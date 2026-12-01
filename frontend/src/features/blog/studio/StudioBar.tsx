import type { ReactNode } from 'react';
import { Link } from 'react-router';
import logo from '@/assets/brand/ascenexaai-horizontal-light.svg';
import { wrap } from '@/components/ui/classes';
import { site } from '@/config/site';
import { cx } from '@/lib/cx';

interface StudioBarProps {
  /** Next to the logo: back link, mode. */
  children?: ReactNode;
  /** Right side: publish, sign out. */
  actions?: ReactNode;
}

/** The studio's own slim header: brand, where you are, and the actions for this screen. */
export function StudioBar({ children, actions }: StudioBarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-mist print:hidden!">
      <div className={cx(wrap, 'flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3')}>
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
          <Link to="/" className="flex items-center gap-3 rounded-sm no-underline" aria-label={`${site.name} home`}>
            <img src={logo} alt="" width="150" height="27" className="block h-auto w-[150px] max-[520px]:w-[124px]" />
          </Link>
          <span className="rounded-full bg-lime-wash px-2.5 py-1 text-[13px] leading-none font-bold text-green">Studio</span>
          {children}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
    </header>
  );
}
