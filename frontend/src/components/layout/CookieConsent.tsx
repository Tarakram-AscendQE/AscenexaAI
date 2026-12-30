import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router';
import {
  ALL_CATEGORIES,
  applyCookieConsent,
  cookieConsentSnapshot,
  OPEN_COOKIE_SETTINGS_EVENT,
  savePersistentConsent,
  saveSessionRejection,
  subscribeCookieConsent,
  type ConsentReadResult,
  type CookieConsentRecord,
} from '@/services/cookieConsent';

/** While pre-rendering and hydrating: nothing read yet, so no banner in the static HTML. */
const NOT_READ: ConsentReadResult | null = null;

export function CookieConsent() {
  const stored = useSyncExternalStore(subscribeCookieConsent, cookieConsentSnapshot, () => NOT_READ);
  const [reopened, setReopened] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const bannerRef = useRef<HTMLElement>(null);

  // Consent signals, cookie clean-up and Google Tag Manager follow the saved choice, in every tab.
  useEffect(() => {
    if (stored) applyCookieConsent(stored.consent);
  }, [stored]);

  useEffect(() => {
    const onOpenSettings = () => {
      setSaveError(null);
      setReopened(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpenSettings);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, onOpenSettings);
  }, []);

  useEffect(() => {
    if (reopened) bannerRef.current?.focus();
  }, [reopened]);

  const choose = (save: () => CookieConsentRecord) => {
    try {
      save();
      setSaveError(null);
      setReopened(false);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Your cookie preferences could not be saved.');
    }
  };

  if (!stored) return null;
  const consent = stored.consent;
  const error = saveError ?? (reopened ? null : stored.error);
  if (consent && !reopened) return null;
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
          <circle cx="8" cy="10" r="1" fill="currentColor" />
          <circle cx="12" cy="15" r="1" fill="currentColor" />
          <circle cx="15" cy="9" r="1" fill="currentColor" />
        </svg>
        Cookie consent
      </h2>
      <p className="mt-2 text-[15px] leading-relaxed">
        We use cookies to enhance your browsing experience, analyse website traffic and improve our services. You can change your choice at any time.{' '}
        <Link className="font-bold text-lime underline underline-offset-2 hover:text-white" to="/cookie-policy">
          Cookie Policy
        </Link>
      </p>
      {current && (
        <p className="mt-2 text-[13px] text-on-navy">Current choice: {current === 'accepted' ? 'all cookies accepted' : 'optional cookies rejected'}.</p>
      )}
      <div className="mt-4 flex gap-2.5">
        <button
          type="button"
          className="flex-1 rounded-md border-2 border-lime bg-lime px-4 py-2.5 font-bold text-navy hover:border-lime-hover hover:bg-lime-hover"
          onClick={() => choose(() => savePersistentConsent(ALL_CATEGORIES, 'accepted'))}
        >
          Accept
        </button>
        <button
          type="button"
          className="flex-1 rounded-md border-2 border-[#7b8c98] bg-transparent px-4 py-2.5 font-bold text-white hover:border-white"
          onClick={() => choose(saveSessionRejection)}
        >
          Reject
        </button>
      </div>
      {error && (
        <p className="mt-3 text-sm text-lime" role="alert">
          {error}
        </p>
      )}
    </aside>
  );
}
