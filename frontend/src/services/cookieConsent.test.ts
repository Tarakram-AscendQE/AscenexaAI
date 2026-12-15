import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ALL_CATEGORIES,
  CONSENT_STORAGE_KEY,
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
  document.head.querySelector('#ascendqe-gtm')?.remove();
});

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

  it('loads Google Tag Manager only once analytics or marketing is allowed', () => {
    applyCookieConsent(saveSessionRejection());
    expect(document.getElementById('ascendqe-gtm')).toBeNull();
    applyCookieConsent(savePersistentConsent(ALL_CATEGORIES, 'accepted'));
    expect(document.getElementById('ascendqe-gtm')).toHaveAttribute('src', expect.stringContaining('googletagmanager.com/gtm.js'));
  });
});
