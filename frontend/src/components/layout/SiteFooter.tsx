import { Link } from 'react-router';
import logoReverse from '@/assets/brand/ascenexaai-horizontal-reverse.svg';
import { wrap } from '@/components/ui/classes';
import { linkedinUrl, site } from '@/config/site';

const LINK = 'text-on-navy no-underline hover:text-white hover:underline';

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
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-wrap justify-between gap-x-8 gap-y-3 border-t border-navy-line pt-5.5 text-[14.5px]">
          <span>
            © {site.year} {site.name}. {site.descriptor}.
          </span>
          <span>This website sets no cookies and loads nothing from third parties.</span>
        </div>
      </div>
    </footer>
  );
}
