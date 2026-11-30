import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

interface PageProps {
  children: ReactNode;
  className?: string;
}

/**
 * The <main> landmark for a content page. The skip link targets #main, and focus moves here
 * after client-side navigation so screen-reader users hear the new page.
 */
export function Page({ children, className }: PageProps) {
  return (
    <main id="main" className={cx('page', className)} tabIndex={-1}>
      {children}
    </main>
  );
}
