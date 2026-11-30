import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { buttons, wrap } from './classes';
import { HeroFacet } from './HeroFacet';

interface PageHeadProps {
  title: ReactNode;
  lead: ReactNode;
  /** In-page shortcuts shown as pills: [#anchor, label]. */
  crumbs?: readonly (readonly [string, string])[];
}

/** The navy heading at the top of every inner page. */
export function PageHead({ title, lead, crumbs }: PageHeadProps) {
  return (
    <section className="relative overflow-hidden bg-navy pt-21 pb-19 text-white theme-navy max-[720px]:pt-14 max-[720px]:pb-13">
      <HeroFacet variant="page" />
      <div className={`${wrap} relative`}>
        <h1 className="max-w-[17ch] text-[clamp(40px,6vw,72px)] leading-[.98] tracking-[-.04em]">{title}</h1>
        <p className="mt-6 max-w-[60ch] text-lead">{lead}</p>
        {crumbs && (
          <div className="mt-[34px] flex flex-wrap gap-2.5">
            {crumbs.map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="rounded-full border border-navy-line px-4 py-2 text-[15.5px] font-bold text-white no-underline hover:border-lime hover:text-lime"
              >
                {label}
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export interface ClosingBandProps {
  title: ReactNode;
  lead: ReactNode;
  cta: { to: string; label: string };
}

/** The navy call to action at the foot of a page. Not printed. */
export function ClosingBand({ title, lead, cta }: ClosingBandProps) {
  return (
    <section className="relative overflow-hidden bg-navy text-white theme-navy print:hidden!">
      <HeroFacet />
      <div
        className={`${wrap} relative grid grid-cols-[minmax(0,1.3fr)_auto] items-end gap-x-14 gap-y-8 py-24 max-[820px]:grid-cols-[minmax(0,1fr)] max-[820px]:py-16`}
      >
        <div>
          <h2 className="max-w-[24ch] text-title">{title}</h2>
          <p className="mt-4.5 max-w-[60ch] text-lead">{lead}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link className={buttons.lime} to={cta.to}>
            {cta.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
