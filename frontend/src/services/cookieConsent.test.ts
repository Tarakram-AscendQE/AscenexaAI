import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ALL_CATEGORIES,
  CONSENT_STORAGE_KEY,
  COOKIE_CONSENT_MAX_AGE_MS,
  COOKIE_CONSENT_POLICY_VERSION,
  applyCookieConsent,
  cookieConsentSnapshot,
  readCookieConsent,
  savePersistentConsent,
  saveSessionRejection,
  subscribeCookieConsent,
} from './cookieConsent';

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  delete window.dataLayer;
  delete window.gtag;
});

/** The consent commands sent to Google so far, as plain arrays. */
const consentCalls = () =>
  (window.dataLayer ?? []).filter((e) => typeof e === 'object' && e !== null && 'length' in e).map((e) => Array.from(e as ArrayLike<unknown>));

const DEFAULTS_SCRIPT = readFileSync(path.resolve('public/gtm-consent.js'), 'utf8');
// eslint-disable-next-line @typescript-eslint/no-implied-eval
const runDefaultsScript = (): unknown => new Function(DEFAULTS_SCRIPT)();

describe('cookie consent', () => {
  it('keeps an accept for later visits and a reject for this session only', () => {
    expect(readCookieConsent().consent).toBeNull();
    savePersistentConsent(ALL_CATEGORIES, 'accepted');
    expect(readCookieConsent().consent?.status).toBe('accepted');
    saveSessionRejection();
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBeNull();
    expect(readCookieConsent().consent?.status).toBe('rejected');
  });

  it('drops a saved record that is not a valid choice', () => {
    localStorage.setItem(
      CONSENT_STORAGE_KEY,
      JSON.stringify({ status: 'accepted', categories: { strictlyNecessary: false }, timestamp: new Date().toISOString(), policyVersion: '1.0' }),
    );
    expect(readCookieConsent().consent).toBeNull();
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBeNull();
  });

  it('gives the banner the same snapshot until the choice changes, and tells it when it does', () => {
    const onChange = vi.fn();
    const unsubscribe = subscribeCookieConsent(onChange);
    const before = cookieConsentSnapshot();
    expect(cookieConsentSnapshot()).toBe(before);
    savePersistentConsent(ALL_CATEGORIES, 'accepted');
    expect(onChange).toHaveBeenCalledOnce();
    expect(cookieConsentSnapshot()).not.toBe(before);
    expect(cookieConsentSnapshot().consent?.status).toBe('accepted');
    unsubscribe();
  });

  it('sends the choice to Google Consent Mode: denied until accepted', () => {
    applyCookieConsent(null);
    expect(consentCalls()[0]).toEqual(['consent', 'default', expect.objectContaining({ analytics_storage: 'denied', ad_storage: 'denied' })]);
    expect(consentCalls().at(-1)).toEqual(['consent', 'update', expect.objectContaining({ analytics_storage: 'denied' })]);
    applyCookieConsent(savePersistentConsent(ALL_CATEGORIES, 'accepted'));
    expect(consentCalls().at(-1)).toEqual(['consent', 'update', expect.objectContaining({ analytics_storage: 'granted', ad_storage: 'granted' })]);
    applyCookieConsent(saveSessionRejection());
    expect(consentCalls().at(-1)).toEqual(['consent', 'update', expect.objectContaining({ analytics_storage: 'denied', ad_storage: 'denied' })]);
  });
});

describe('consent defaults before Google Tag Manager (public/gtm-consent.js)', () => {
  it('starts with everything denied and queues the Tag Manager start', () => {
    runDefaultsScript();
    expect(consentCalls()).toEqual([
      ['consent', 'default', expect.objectContaining({ analytics_storage: 'denied', ad_storage: 'denied', wait_for_update: 500 })],
    ]);
    expect(window.dataLayer).toContainEqual(expect.objectContaining({ event: 'gtm.js' }));
  });

  it('applies a choice saved on an earlier visit at once, and ignores a rejected or expired one', () => {
    savePersistentConsent(ALL_CATEGORIES, 'accepted');
    runDefaultsScript();
    expect(consentCalls()[1]).toEqual(['consent', 'update', expect.objectContaining({ analytics_storage: 'granted', ad_storage: 'granted' })]);

    delete window.dataLayer;
    const old = new Date(Date.now() - COOKIE_CONSENT_MAX_AGE_MS - 1000).toISOString();
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify({ ...readCookieConsent().consent, timestamp: old }));
    runDefaultsScript();
    expect(consentCalls()).toHaveLength(1);
  });

  it('reads the same storage key, policy version and time limit as the cookie banner', () => {
    expect(DEFAULTS_SCRIPT).toContain(`'${CONSENT_STORAGE_KEY}'`);
    expect(DEFAULTS_SCRIPT).toContain(`policyVersion === '${COOKIE_CONSENT_POLICY_VERSION}'`);
    expect(COOKIE_CONSENT_MAX_AGE_MS).toBe(180 * 24 * 60 * 60 * 1000);
    expect(DEFAULTS_SCRIPT).toContain('180 * 24 * 60 * 60 * 1000');
  });
});
