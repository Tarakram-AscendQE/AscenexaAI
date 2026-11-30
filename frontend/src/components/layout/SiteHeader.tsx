import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import logoReverse from '@/assets/brand/ascenexaai-horizontal-reverse.svg';
import { site } from '@/config/site';

const NAV = [
  { to: '/solutions', label: 'Solutions' },
  { to: '/ai-dlc', label: 'AI-DLC' },
  { to: '/services', label: 'Services' },
  { to: '/decision-grade', label: 'Decision Grade' },
  { to: '/about', label: 'About' },
] as const;

export function SiteHeader() {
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
    <header className="site-header on-navy">
      <div className="wrap">
        <Link className="logo-link" to="/" aria-label={`${site.name} home`}>
          <img src={logoReverse} alt={site.name} width="214" height="39" />
        </Link>
        <button ref={toggleRef} className="nav-toggle" type="button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <nav className={open ? 'site-nav open' : 'site-nav'} id="site-nav" aria-label="Main">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={() => undefined} onClick={() => setOpen(false)}>
              {n.label}
            </NavLink>
          ))}
          <NavLink className={() => 'nav-cta'} to="/contact" onClick={() => setOpen(false)}>
            Let’s talk
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
