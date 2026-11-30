import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { cx } from '@/lib/cx';
import { applyHead } from './head';
import { routeFor } from './routes';

/**
 * Shared frame for every page: skip link, header, footer. On client-side navigation it updates the
 * document head, scrolls to the top (or to the #anchor) and moves focus to the new page's <main>.
 */
export function SiteLayout() {
  const { pathname, hash } = useLocation();
  const route = routeFor(pathname);
  const first = useRef(true);

  useEffect(() => {
    applyHead(route);
  }, [route]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const target = hash.length > 1 && route.id !== 'decision-grade' ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
    document.getElementById('main')?.focus({ preventScroll: true });
    // Only page changes move scroll and focus; in-page #anchors are left to the browser.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <div className={cx('app', route.id === 'decision-grade' && 'app-tool')}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <Suspense fallback={<main id="main" className="page" tabIndex={-1} />}>
        <Outlet />
      </Suspense>
      <SiteFooter />
    </div>
  );
}
