import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { wrap } from './classes';

type Tone = 'white' | 'mist' | 'navy' | 'rule';

const TONE: Record<Tone, string> = {
  white: '',
  mist: 'bg-mist',
  navy: 'theme-navy bg-navy text-white',
  rule: 'border-t border-line',
};

interface BandProps {
  tone?: Tone;
  id?: string;
  /** Classes for the inner page column (layout grids, for example). */
  inner?: string;
  /** Extra classes for the section itself (rarely needed). */
  className?: string;
  children: ReactNode;
}

/** A full-width page section with generous vertical spacing and a centred column. */
export function Band({ tone = 'white', id, inner, className, children }: BandProps) {
  return (
    <section id={id} className={cx('py-26 max-[720px]:py-17', TONE[tone], className)}>
      <div className={cx(wrap, inner)}>{children}</div>
    </section>
  );
}

/** The heading row of a band: a large title, with the lead paragraph beside it on wide screens. */
export function BandHead({ title, lead }: { title: ReactNode; lead: ReactNode }) {
  return (
    <div className="mb-14 grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-end gap-x-16 gap-y-7 max-[860px]:mb-10 max-[860px]:grid-cols-[minmax(0,1fr)]">
      <h2 className="text-title">{title}</h2>
      <p className="max-w-[60ch] justify-self-end text-lead max-[860px]:justify-self-start">{lead}</p>
    </div>
  );
}
