import { Link } from 'react-router';
import { openCookieSettings } from '@/services/cookieConsent';
import logoReverse from '@/assets/brand/ascenexaai-horizontal-reverse.svg';
import { SOCIAL_LINKS } from '@/app/companies';
import { wrap } from '@/components/ui/classes';
import { linkedinUrl, site } from '@/config/site';

const LINK = 'text-on-navy no-underline hover:text-white hover:underline';
function SocialIcon({ name }: { name: string }) {
  const iconClass = 'size-5';
  if (name === 'Instagram') {
    return (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  const paths: Record<string, string> = {
    LinkedIn:
      'M5.2 7.6a1.9 1.9 0 1 0 0-3.8 1.9 1.9 0 0 0 0 3.8ZM3.6 9h3.2v11H3.6V9Zm5.2 0h3.1v1.5h.1a3.4 3.4 0 0 1 3.1-1.7c3.3 0 3.9 2.2 3.9 5V20h-3.2v-5.5c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8V20H8.8V9Z',
    X: 'M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.8 5.7 22H2.5l7.3-8.4L1.9 2h6.5l4.5 6.7L18.9 2Zm-1.1 18h1.7L7.4 3.9H5.6L17.8 20Z',
    YouTube:
      'M23.5 6.2a3 3 0 0 0-2.1-2.1C19.6 3.6 12 3.6 12 3.6s-7.6 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.8.5 9.4.5 9.4.5s7.6 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z',
    Facebook: 'M13.6 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6H17V3.1c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v2.1H7.1v3.2H10V21h3.6Z',
  };
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-navy-line bg-navy text-[15.5px] text-on-navy theme-navy print:hidden!">
      <div className={`${wrap} pt-14 pb-9`}>
        <div className="grid grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] gap-x-10 gap-y-9 max-[820px]:grid-cols-2 max-[820px]:*:first:col-span-full">
          <div>
            <Link className="block leading-[0] no-underline" to="/" aria-label={`${site.name} home`}>
              <img className="-ml-1.5 block h-auto w-[190px]" src={logoReverse} alt={site.name} width="190" height="35" />
            </Link>
            <p className="mt-3 text-[16.5px] text-lime">{site.brandLine}</p>
            <ul className="mt-5 flex items-center gap-3" aria-label="AscenexaAI on social media">
              {SOCIAL_LINKS.map((link) => (
                <li key={link.name}>
                  <a
                    className="grid size-10 place-items-center rounded-full border border-navy-line text-on-navy hover:border-lime hover:text-lime"
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`AscenexaAI on ${link.name} (opens in a new tab)`}
                    title={link.name}
                  >
                    <SocialIcon name={link.name} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-3 text-[15px] text-white">Solutions</h2>
            <ul className="flex flex-col gap-[9px]">
              <li>
                <Link className={LINK} to="/solutions#growth">
                  Growth and commerce
                </Link>
              </li>
              <li>
                <Link className={LINK} to="/solutions#operations">
                  AI operations and value
                </Link>
              </li>
              <li>
                <Link className={LINK} to="/solutions#engineering">
                  Dependable software and AI
                </Link>
              </li>
              <li>
                <Link className={LINK} to="/solutions#status-key">
                  What the status labels mean
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="mb-3 text-[15px] text-white">Engineering</h2>
            <ul className="flex flex-col gap-[9px]">
              <li>
                <Link className={LINK} to="/ai-dlc#harness">
                  Custom AI-DLC harnesses
                </Link>
              </li>
              <li>
                <Link className={LINK} to="/ai-dlc#skills">
                  AI-DLC skill programs
                </Link>
              </li>
              <li>
                <Link className={LINK} to="/services">
                  Services
                </Link>
              </li>
              <li>
                <Link className={LINK} to="/decision-grade">
                  Decision Grade, a free tool
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="mb-3 text-[15px] text-white">Company</h2>
            <ul className="flex flex-col gap-[9px]">
              <li>
                <Link className={LINK} to="/about">
                  About
                </Link>
              </li>
              <li>
                <Link className={LINK} to="/contact">
                  Contact
                </Link>
              </li>
              <li>
                <a className={LINK} href={linkedinUrl} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
              </li>
              <li>
                <Link className={LINK} to="/privacy">
                  Privacy
                </Link>
              </li>
              <li>
                <Link className={LINK} to="/cookie-policy">
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-wrap justify-between gap-x-8 gap-y-3 border-t border-navy-line pt-5.5 text-[14.5px]">
          <span>
            © {site.year} {site.name}. {site.descriptor}.
          </span>
          <button type="button" className="text-on-navy underline underline-offset-2 hover:text-lime" onClick={openCookieSettings}>
            Cookie settings
          </button>
        </div>
      </div>
    </footer>
  );
}
