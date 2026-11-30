/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Public address of the site, e.g. https://www.ascenexa.ai. Enables canonical links and sitemap.xml. */
  readonly VITE_SITE_URL?: string;
  /** Contact email. When empty, the contact page offers LinkedIn only. */
  readonly VITE_CONTACT_EMAIL?: string;
  /** Founder's LinkedIn profile URL. */
  readonly VITE_LINKEDIN_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
