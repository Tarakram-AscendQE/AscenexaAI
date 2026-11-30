import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { cx } from '@/lib/cx';
import { more, ticks } from './classes';
import { Status, type StatusKind } from './Status';

export interface EntryProps {
  id: string;
  title: ReactNode;
  /** h3 inside a group (Solutions); h2 when the entry is a top-level section (Services, AI-DLC). */
  level?: 'h2' | 'h3';
  /** Font size for an h2 entry title (each page uses its own scale). */
  titleSize?: string;
  sub?: string;
  status?: { kind: StatusKind; label: string };
  body: ReactNode;
  start: ReactNode;
  listHeading: string;
  listLevel?: 'h3' | 'h4';
  items: readonly string[];
  cta: { to: string; label: string; vh?: string };
  className?: string;
}

/** One offering: name and status, what it is, how it starts, what an engagement covers, and a link to talk. */
export function Entry({ id, title, level = 'h3', titleSize, sub, status, body, start, listHeading, listLevel = 'h4', items, cta, className }: EntryProps) {
  const Title = level;
  const ListHeading = listLevel;
  return (
    <article id={id} className={cx('border-t-2 border-navy pt-[26px] target:border-t-green', className)}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div>
          <Title
            className={level === 'h3' ? 'text-[clamp(26px,3vw,34px)] leading-[1.1] tracking-[-.025em]' : cx('leading-[1.05] tracking-[-.032em]', titleSize)}
          >
            {title}
          </Title>
          {sub && <p className="mt-1.5 font-bold text-green">{sub}</p>}
        </div>
        {status && <Status kind={status.kind}>{status.label}</Status>}
      </div>
      <div className="mt-4.5 grid grid-cols-2 gap-x-12 gap-y-5 max-[760px]:grid-cols-[minmax(0,1fr)]">
        <div>
          <p className="text-[18px] text-ink">{body}</p>
          <p className="mt-4.5 border-l-3 border-lime pl-3.5 text-[16px] text-slate">{start}</p>
        </div>
        <div>
          <ListHeading className="mb-3 text-[15.5px] leading-[1.4] tracking-normal">{listHeading}</ListHeading>
          <ul className={ticks}>
            {items.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <Link className={cx(more, 'mt-4.5 inline-block')} to={cta.to}>
            {cta.label}
            {cta.vh && <span className="sr-only">{cta.vh}</span>}
          </Link>
        </div>
      </div>
    </article>
  );
}
