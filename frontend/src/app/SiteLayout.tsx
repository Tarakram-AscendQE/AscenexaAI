import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { applyHead } from './head';
import { routeFor } from './routes';

/**
 * Shared frame for every page: skip link, header, footer. The blog studio is a work tool with its own
 * slim bar, so it has neither the site header nor the footer. On client-side navigation it updates the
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
    <>
      <a className="absolute -top-15 left-3 z-50 rounded-sm bg-lime px-3.5 py-2.5 font-bold text-navy no-underline focus:top-3 print:hidden!" href="#main">
        Skip to content
      </a>
      {route.id !== 'studio' && <SiteHeader sticky={route.id !== 'decision-grade'} />}
      <Suspense fallback={<main id="main" tabIndex={-1} />}>
        <Outlet />
      </Suspense>
      {route.id !== 'studio' && <SiteFooter />}
    </>
  );
}
