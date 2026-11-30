import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { useHydrated } from '@/lib/useHydrated';

export interface ContextTab<K extends string> {
  id: K;
  label: string;
  sub: string;
  panel: ReactNode;
}

interface ContextSwitcherProps<K extends string> {
  tabs: readonly ContextTab<K>[];
  selected: K;
  onSelect: (id: K) => void;
}

/**
 * Vertical tabs (WAI-ARIA tabs pattern: arrow keys, Home and End). Without JavaScript the tab list is
 * hidden by CSS and every panel is shown, so the pre-rendered page shows all panels until hydration.
 */
export function ContextSwitcher<K extends string>({ tabs, selected, onSelect }: ContextSwitcherProps<K>) {
  const hydrated = useHydrated();
  const refs = useRef<Partial<Record<K, HTMLButtonElement | null>>>({});

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = tabs.findIndex((t) => t.id === selected);
    const j =
      e.key === 'ArrowDown' || e.key === 'ArrowRight'
        ? i + 1
        : e.key === 'ArrowUp' || e.key === 'ArrowLeft'
          ? i - 1
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? tabs.length - 1
              : null;
    if (j == null) return;
    e.preventDefault();
    const next = tabs[(j + tabs.length) % tabs.length]!;
    onSelect(next.id);
    refs.current[next.id]?.focus();
  };

  return (
    <div className="grid grid-cols-[300px_minmax(0,1fr)] items-start gap-12 max-[860px]:grid-cols-[minmax(0,1fr)] max-[860px]:gap-5 no-js:grid-cols-[minmax(0,1fr)]">
      <div className="flex flex-col gap-2 no-js:hidden" role="tablist" aria-orientation="vertical" aria-label="Your context">
        {tabs.map((t) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            className="group cursor-pointer rounded-md border border-line bg-white px-4.5 py-4 text-left text-[19px] font-bold text-navy aria-selected:border-navy aria-selected:bg-navy aria-selected:text-white forced-colors:aria-selected:outline-2 forced-colors:aria-selected:-outline-offset-2 forced-colors:aria-selected:outline-[Highlight]"
            id={'tab-' + t.id}
            aria-controls={'panel-' + t.id}
            aria-selected={t.id === selected}
            tabIndex={t.id === selected ? 0 : -1}
            onClick={() => onSelect(t.id)}
            onKeyDown={onKeyDown}
          >
            {t.label}
            <span className="mt-0.5 block text-[14.5px] font-normal text-slate group-aria-selected:text-lime">{t.sub}</span>
          </button>
        ))}
      </div>
      <div>
        {tabs.map((t) => (
          <div
            key={t.id}
            className="rounded-lg border border-line bg-white p-8.5 max-[860px]:p-6 no-js:[&+&]:mt-4"
            role="tabpanel"
            id={'panel-' + t.id}
            aria-labelledby={'tab-' + t.id}
            hidden={hydrated && t.id !== selected}
          >
            {t.panel}
          </div>
        ))}
      </div>
    </div>
  );
}
