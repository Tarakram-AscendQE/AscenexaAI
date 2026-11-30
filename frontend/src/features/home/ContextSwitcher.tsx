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
    <div className="contexts">
      <div className="context-tabs" role="tablist" aria-orientation="vertical" aria-label="Your context">
        {tabs.map((t) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            id={'tab-' + t.id}
            aria-controls={'panel-' + t.id}
            aria-selected={t.id === selected}
            tabIndex={t.id === selected ? 0 : -1}
            onClick={() => onSelect(t.id)}
            onKeyDown={onKeyDown}
          >
            {t.label}
            <span>{t.sub}</span>
          </button>
        ))}
      </div>
      <div className="context-panels">
        {tabs.map((t) => (
          <div key={t.id} className="context-panel" role="tabpanel" id={'panel-' + t.id} aria-labelledby={'tab-' + t.id} hidden={hydrated && t.id !== selected}>
            {t.panel}
          </div>
        ))}
      </div>
    </div>
  );
}
