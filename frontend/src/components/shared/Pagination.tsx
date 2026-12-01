interface PaginationProps {
  page: number;
  pages: number;
  onPage: (page: number) => void;
  label?: string;
}

/** Page numbers with previous and next, for any paginated list (see paginate.ts). Shows the first, last and two either side of the current page. */
export function Pagination({ page, pages, onPage, label = 'Pages' }: PaginationProps) {
  if (pages <= 1) return null;
  const items: (number | 'gap')[] = [];
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 2) items.push(p);
    else if (items[items.length - 1] !== 'gap') items.push('gap');
  }
  // Colours live only in `idle` and `on`: two colour classes on one element would fight over the cascade.
  const base = 'min-w-11 cursor-pointer rounded-md border-[1.5px] px-3 py-2 text-[15.5px] leading-[1.2] disabled:cursor-not-allowed disabled:opacity-45';
  const idle = `${base} border-control bg-white text-navy hover:border-navy`;
  const on = `${base} border-navy bg-navy font-bold text-white forced-colors:outline-2 forced-colors:-outline-offset-2 forced-colors:outline-[Highlight]`;
  return (
    <nav aria-label={label} className="mt-12 flex flex-wrap items-center justify-center gap-2">
      <button type="button" className={idle} disabled={page === 1} onClick={() => onPage(page - 1)}>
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
            className={p === page ? on : idle}
            aria-current={p === page ? 'page' : undefined}
            aria-label={`Page ${p}`}
            onClick={() => onPage(p)}
          >
            {p}
          </button>
        ),
      )}
      <button type="button" className={idle} disabled={page === pages} onClick={() => onPage(page + 1)}>
        Next
      </button>
    </nav>
  );
}
