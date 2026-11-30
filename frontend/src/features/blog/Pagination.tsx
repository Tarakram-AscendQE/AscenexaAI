import { cx } from '@/lib/cx';

interface PaginationProps {
  page: number;
  pages: number;
  onPage: (page: number) => void;
  label?: string;
}

/** Page numbers with previous and next. Shows the first, last and two either side of the current page. */
export function Pagination({ page, pages, onPage, label = 'Pages' }: PaginationProps) {
  if (pages <= 1) return null;
  const items: (number | 'gap')[] = [];
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 2) items.push(p);
    else if (items[items.length - 1] !== 'gap') items.push('gap');
  }
  const btn =
    'min-w-11 cursor-pointer rounded-md border-[1.5px] border-control bg-white px-3 py-2 text-[15.5px] leading-[1.2] text-navy hover:border-navy disabled:cursor-not-allowed disabled:opacity-45';
  return (
    <nav aria-label={label} className="mt-12 flex flex-wrap items-center justify-center gap-2">
      <button type="button" className={btn} disabled={page === 1} onClick={() => onPage(page - 1)}>
        Previous
      </button>
      {items.map((p, i) =>
        p === 'gap' ? (
          <span key={`g${i}`} className="px-1 text-slate" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            className={cx(btn, p === page && 'border-navy bg-navy font-bold text-white hover:border-navy')}
            aria-current={p === page ? 'page' : undefined}
            aria-label={`Page ${p}`}
            onClick={() => onPage(p)}
          >
            {p}
          </button>
        ),
      )}
      <button type="button" className={btn} disabled={page === pages} onClick={() => onPage(page + 1)}>
        Next
      </button>
    </nav>
  );
}
