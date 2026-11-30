import { cx } from '@/lib/cx';

/** The angled brand facet behind navy heroes, page heads and closing bands. Decorative only. */
export function HeroFacet({ variant = 'hero' }: { variant?: 'hero' | 'page' }) {
  return (
    <svg
      className={cx(
        'pointer-events-none absolute -top-[8%] -right-[6%] h-[128%] w-auto max-w-none max-[980px]:-right-[40%]',
        variant === 'page' ? 'opacity-75' : 'max-[980px]:opacity-60',
      )}
      viewBox="0 0 60 54"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M0 54 30 0h12L12 54Z" fill="#162a3b" />
      <path d="M40 24l20 30H42L30 36Z" fill="#1b3a3d" />
    </svg>
  );
}
