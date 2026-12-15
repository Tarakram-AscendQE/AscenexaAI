import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import logoReverse from '@/assets/brand/ascenexaai-horizontal-reverse.svg';
import { wrap } from '@/components/ui/classes';
import { site } from '@/config/site';
import { cx } from '@/lib/cx';

const NAV = [
  { to: '/solutions', label: 'Solutions' },
  { to: '/ai-dlc', label: 'AI-DLC' },
  { to: '/services', label: 'Services' },
  { to: '/decision-grade', label: 'Decision Grade' },
  { to: '/blogs', label: 'Blog' },
  { to: '/about', label: 'About' },
] as const;

const LINK =
  'rounded-sm px-3 py-2.5 text-[16px] whitespace-nowrap text-on-navy no-underline hover:text-white aria-[current=page]:rounded-none aria-[current=page]:text-white aria-[current=page]:shadow-[inset_0_-2px_0_var(--color-lime)] max-[1000px]:rounded-none max-[1000px]:border-t max-[1000px]:border-navy-line max-[1000px]:px-1 max-[1000px]:py-[13px] max-[1000px]:aria-[current=page]:pl-3.5 max-[1000px]:aria-[current=page]:shadow-[inset_3px_0_0_var(--color-lime)] forced-colors:aria-[current=page]:outline-2 forced-colors:aria-[current=page]:-outline-offset-2 forced-colors:aria-[current=page]:outline-[Highlight]';
// The call to action ignores the current-page underline, as in v1; on phones it keeps v1's left inset.
const CTA =
  'ml-2.5 rounded-md bg-lime px-4.5 py-2.5 text-[16px] font-bold text-navy no-underline hover:bg-lime-hover hover:text-navy max-[1000px]:m-0 max-[1000px]:mt-3.5 max-[1000px]:text-center max-[1000px]:aria-[current=page]:pl-3.5';

/** The navy site header. Sticky, except on the Decision Grade page, which has its own sticky tool bar. */
export function SiteHeader({ sticky = true }: { sticky?: boolean }) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();

  // Close the menu whenever the page changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={cx('z-20 border-b border-navy-line bg-navy text-white theme-navy print:hidden!', sticky ? 'sticky top-0' : 'static')}>
      <div
        className={cx(wrap, 'flex min-h-18 items-center gap-6 max-[1000px]:flex-wrap max-[332px]:flex-nowrap max-[332px]:gap-0', open && 'max-[1000px]:pt-3')}
      >
        <Link className="block flex-none leading-[0]" to="/" aria-label={`${site.name} home`}>
          <img className="block h-auto w-[214px] max-[1000px]:w-[190px] max-[332px]:w-[160px]" src={logoReverse} alt={site.name} width="214" height="39" />
        </Link>
        <button
          ref={toggleRef}
          className="ml-auto hidden rounded-md border border-navy-line bg-transparent px-3.5 py-[9px] text-[15px] font-bold text-white max-[332px]:px-2.5 max-[1000px]:js:block"
          type="button"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        <nav
          data-open={open || undefined}
          className="ml-auto flex items-center gap-1.5 max-[1000px]:m-0 max-[1000px]:basis-full max-[1000px]:flex-col max-[1000px]:items-stretch max-[1000px]:gap-0 max-[1000px]:pt-1.5 max-[1000px]:pb-4.5 max-[1000px]:js:hidden max-[1000px]:js:data-open:flex"
          id="site-nav"
          aria-label="Main"
        >
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={LINK} onClick={() => setOpen(false)}>
              {n.label}
            </NavLink>
          ))}
          <NavLink className={CTA} to="/contact" onClick={() => setOpen(false)}>
            Let’s talk
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
