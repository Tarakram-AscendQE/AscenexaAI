/*
 * Google Consent Mode defaults. Runs before Google Tag Manager (the next script in index.html) loads.
 * Everything starts denied: Google Analytics sets no cookies until the visitor accepts in the cookie
 * banner, which sends the update (src/services/cookieConsent.ts). A choice saved on an earlier visit
 * is applied here at once, so the first page view already follows it. The storage key, policy version
 * and 180-day limit match cookieConsent.ts (checked by its tests).
 * An external file, not inline: the Content-Security-Policy forbids inline scripts.
 */
(function () {
  var w = window;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function () {
    w.dataLayer.push(arguments);
  };
  var state = function (on) {
    return on ? 'granted' : 'denied';
  };
  var consentFor = function (c) {
    return {
      analytics_storage: state(c.analytics),
      ad_storage: state(c.marketing),
      ad_user_data: state(c.marketing),
      ad_personalization: state(c.marketing),
      functionality_storage: state(c.functional),
      personalization_storage: state(c.functional),
      security_storage: 'granted',
    };
  };
  var defaults = consentFor({});
  defaults.wait_for_update = 500;
  w.gtag('consent', 'default', defaults);

  var saved = null;
  try {
    saved = JSON.parse(w.localStorage.getItem('ascendqe.cookie-consent') || 'null');
  } catch (e) {
    saved = null;
  }
  var valid =
    saved &&
    saved.policyVersion === '1.0' &&
    (saved.status === 'accepted' || saved.status === 'customized') &&
    saved.categories &&
    Date.now() - Date.parse(saved.timestamp) <= 180 * 24 * 60 * 60 * 1000;
  if (valid) w.gtag('consent', 'update', consentFor(saved.categories));

  w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
})();
