import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import {
  ALL_CATEGORIES,
  applyCookieConsent,
  CONSENT_STORAGE_KEY,
  OPEN_COOKIE_SETTINGS_EVENT,
  readCookieConsent,
  savePersistentConsent,
  saveSessionRejection,
  SESSION_REJECTION_KEY,
  type CookieConsentRecord,
} from '@/services/cookieConsent';

export function CookieConsent() {
  const [consent, setConsent] = useState<CookieConsentRecord | null>(null);
  const [ready, setReady] = useState(false);
  const [reopened, setReopened] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bannerRef = useRef<HTMLElement>(null);

  const apply = useCallback((next: CookieConsentRecord | null) => {
    setConsent(next);
    applyCookieConsent(next);
  }, []);

  useEffect(() => {
    const result = readCookieConsent();
    setError(result.error);
    apply(result.consent);
    setReady(true);
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === CONSENT_STORAGE_KEY || event.key === SESSION_REJECTION_KEY) {
        const updated = readCookieConsent();
        setError(updated.error);
        apply(updated.consent);
      }
    };
    const onOpenSettings = () => {
      setError(null);
      setReopened(true);
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpenSettings);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpenSettings);
    };
  }, [apply]);

  useEffect(() => {
    if (reopened) bannerRef.current?.focus();
  }, [reopened]);

  const choose = (save: () => CookieConsentRecord) => {
    try {
      apply(save());
      setError(null);
      setReopened(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Your cookie preferences could not be saved.');
    }
  };

  if (!ready || (consent && !reopened)) return null;
  const current = consent?.status === 'rejected' ? 'rejected' : consent ? 'accepted' : null;

  return (
    <aside
      ref={bannerRef}
      tabIndex={-1}
      aria-labelledby="cookie-title"
      className="fixed right-4 bottom-4 z-50 w-[min(405px,calc(100vw-32px))] rounded-2xl border border-navy-line bg-navy p-5 text-on-navy shadow-[0_24px_60px_-24px_rgba(13,27,42,.65)] sm:right-6 sm:bottom-6 sm:p-6"
    >
      <h2 id="cookie-title" className="mb-2 flex items-center gap-2 text-[21px] text-white">
        <svg aria-hidden="true" className="size-[22px] text-lime" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M20.5 13A8.5 8.5 0 1 1 11 3.5a5 5 0 0 0 9.5 9.5Z" />
          <circle cx="8" cy="10" r="1" fill="currentColor" /><circle cx="12" cy="15" r="1" fill="currentColor" /><circle cx="15" cy="9" r="1" fill="currentColor" />
        </svg>
        Cookie consent
      </h2>
      <p className="mt-2 text-[15px] leading-relaxed">
        We use cookies to enhance your browsing experience, analyse website traffic and improve our services. You can change your choice at any time.{' '}
        <Link className="font-bold text-lime underline underline-offset-2 hover:text-white" to="/cookie-policy">Cookie Policy</Link>
      </p>
      {current && <p className="mt-2 text-[13px] text-on-navy">Current choice: {current === 'accepted' ? 'all cookies accepted' : 'optional cookies rejected'}.</p>}
      <div className="mt-4 flex gap-2.5">
        <button type="button" className="flex-1 rounded-md border-2 border-lime bg-lime px-4 py-2.5 font-bold text-navy hover:border-lime-hover hover:bg-lime-hover" onClick={() => choose(() => savePersistentConsent(ALL_CATEGORIES, 'accepted'))}>Accept</button>
        <button type="button" className="flex-1 rounded-md border-2 border-[#7b8c98] bg-transparent px-4 py-2.5 font-bold text-white hover:border-white" onClick={() => choose(saveSessionRejection)}>Reject</button>
      </div>
      {error && <p className="mt-3 text-sm text-lime" role="alert">{error}</p>}
    </aside>
  );
}
