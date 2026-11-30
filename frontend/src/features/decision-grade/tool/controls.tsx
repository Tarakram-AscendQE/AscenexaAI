/** Form controls and small display pieces shared by the Decision Grade screens. */
import { useState, type ReactNode } from 'react';
import { cleanCur, eff, LENS, LENS_KEYS, PROOF, PROOF_LEVELS, READY, STEPS, type Bet, type ClaimKey, type Score, type Verdict } from '../logic';
import { Stamp as BrandStamp } from '@/components/ui/Stamp';
import { cx } from '@/lib/cx';
import { stampText } from './brief';
import { useTool } from './ToolContext';
import * as t from './ui';

const MAX_TEXT = 240;

/** Buttons 1 to 5. Pressing the selected number again clears it. */
export function Seg({ id, name, value, onChange }: { id: string; name: string; value: Score; onChange: (v: Score) => void }) {
  return (
    <div className={t.seg} role="group" aria-label={name}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          id={`s-${id}-${n}`}
          className={t.segButton(value === n)}
          aria-pressed={value === n}
          aria-label={`${name}: ${n} of 5`}
          onClick={() => onChange(value === n ? null : n)}
        >
          {n}
        </button>
      ))}
    </div>
  );
}

export type ChipOption<V extends string> = readonly [value: V, label: string, title?: string];

/** A single choice from a few labelled options. */
export function Chips<V extends string>({
  id,
  value,
  options,
  onChange,
}: {
  id: string;
  value: V | '' | undefined;
  options: readonly ChipOption<V>[];
  onChange: (v: V) => void;
}) {
  return (
    <div className={t.chips} role="group">
      {options.map(([v, label, title]) => (
        <button key={v} type="button" id={`c-${id}-${v}`} className={t.chip(value === v)} aria-pressed={value === v} title={title} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  );
}

/** A bold label above a group of controls. */
export function GroupLabel({ children }: { children: ReactNode }) {
  return <span className="text-[14px] font-bold">{children}</span>;
}

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  placeholder?: string;
}

export function TextField({
  id,
  label,
  hint,
  placeholder,
  value,
  onChange,
  currency,
}: FieldProps & { value: string; onChange: (v: string) => void; currency?: boolean }) {
  return (
    <label className={t.field} htmlFor={id}>
      {label}
      {hint && <span className={t.hint}>{hint}</span>}
      <input
        className={t.input}
        id={id}
        type="text"
        placeholder={placeholder ?? ''}
        value={value}
        onChange={(e) => onChange(currency ? cleanCur(e.target.value) : e.target.value.slice(0, MAX_TEXT))}
      />
    </label>
  );
}

const toNum = (s: string): number | null => {
  if (s === '') return null;
  const n = parseFloat(s);
  return isFinite(n) ? n : null;
};

/**
 * A number input. Negative values become 0; percentages are capped at 100. Keeps what the visitor is
 * typing (for example "1.") while the stored value is the parsed number.
 */
export function NumberField({
  id,
  label,
  hint,
  placeholder,
  value,
  onChange,
  max,
  inputLabel,
}: FieldProps & { value: number | null; onChange: (v: number | null) => void; max?: number; inputLabel?: ReactNode }) {
  const [draft, setDraft] = useState(value == null ? '' : String(value));
  // The value can also change from outside (another bet opened, a backup restored).
  if (toNum(draft) !== value) setDraft(value == null ? '' : String(value));

  const change = (raw: string) => {
    let v = toNum(raw);
    let shown = raw;
    if (v != null && v < 0) [v, shown] = [0, '0'];
    if (v != null && max != null && v > max) [v, shown] = [max, String(max)];
    setDraft(shown);
    onChange(v);
  };

  return (
    <label className={t.field} htmlFor={id}>
      {inputLabel ?? label}
      {hint && <span className={t.hint}>{hint}</span>}
      <input
        className={t.input}
        id={id}
        type="number"
        inputMode="decimal"
        min="0"
        max={max}
        placeholder={placeholder ?? ''}
        value={draft}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  );
}

/** "How do you know?" for a claim, with the source it rests on. */
export function ProofBox({ k }: { k: ClaimKey }) {
  const { bet, update } = useTool();
  if (!bet) return null;
  const p = bet.proof[k];
  const doc = p.l === 'doc';
  return (
    <div className="flex flex-col gap-2 border-t border-line pt-3 text-[14.5px]">
      <div className={t.row}>
        <span>How do you know?</span>
        <Chips
          id={`proof.${k}.l`}
          value={p.l}
          options={PROOF_LEVELS.map((x) => [x, PROOF[x][0], PROOF[x][1]] as const)}
          onChange={(l) => update((b) => void (b.proof[k].l = l))}
        />
      </div>
      {p.l !== 'asm' && (
        <>
          <label className={t.field} htmlFor={`src-${k}`}>
            <span className={t.hint}>{doc ? 'Which document, report or system?' : 'Who or what agrees? Name at least two.'} This appears on the brief.</span>
            <input
              className={t.input}
              type="text"
              id={`src-${k}`}
              value={p.src}
              placeholder={doc ? 'Operations dashboard, 12-month average' : 'Head of Operations and Finance partner'}
              onChange={(e) => {
                const src = e.target.value.slice(0, MAX_TEXT);
                update((b) => void (b.proof[k].src = src));
              }}
            />
          </label>
          <span>{eff(p) === 'asm' && <span className={cx(t.small, 'text-stop')}>Until you name the source, this counts as assumed.</span>}</span>
        </>
      )}
    </div>
  );
}

/** The verdict stamp. `hit` plays the landing animation (for a verdict that just changed). */
export function Stamp({ v, size, hit }: { v: Pick<Verdict, 'stage' | 'label' | 'code'>; size?: 'sm'; hit?: boolean }) {
  return <BrandStamp code={v.code} label={stampText(v)} size={size === 'sm' ? 'sm' : 'md'} hit={hit} />;
}

export function StepHead({ n, title, mins, lede }: { n: number; title: string; mins: string; lede: string }) {
  return (
    <>
      <span className={t.eyebrow}>
        Step {n} of 7 / about {mins}
      </span>
      <h2 className={t.sheetH2}>{title}</h2>
      <p className={t.lede}>{lede}</p>
    </>
  );
}

/** Back and Continue buttons under each step. */
export function NavFoot({ i }: { i: number }) {
  const { go } = useTool();
  const p = STEPS[i - 1];
  const n = STEPS[i + 1];
  return (
    <div className="flex flex-wrap justify-between gap-3 print:hidden!">
      {p ? (
        <button type="button" className={t.btn.ghost} onClick={() => go(p[0])}>
          Back to {p[1].toLowerCase()}
        </button>
      ) : (
        <span />
      )}
      {n && (
        <button type="button" className={t.btn.primary} onClick={() => go(n[0])}>
          Continue to {n[1].toLowerCase()}
        </button>
      )}
    </div>
  );
}

/** Lens score bars. */
export function Bars({ m }: { m: Verdict['m'] }) {
  return (
    <div className="flex flex-col gap-[7px]">
      {LENS_KEYS.map((k) => (
        <div className="grid grid-cols-[96px_1fr_34px] items-center gap-2 text-[14.5px]" key={k}>
          <span>{LENS[k][0]}</span>
          <span className="h-2 overflow-hidden rounded-xs bg-wash print:[print-color-adjust:exact]">
            <i className="block h-full bg-navy print:[print-color-adjust:exact]" style={{ width: (m[k] == null ? 0 : m[k] * 20) + '%' }} />
          </span>
          <span className="tabular-nums">{m[k] == null ? '–' : m[k].toFixed(1)}</span>
        </div>
      ))}
    </div>
  );
}

const heatCls = (s: Score) => (s == null ? 'bg-wash text-slate' : s <= 2 ? 'bg-stop-bg text-stop' : s === 3 ? 'bg-hold-bg text-hold' : 'bg-go-bg text-go');

/** The six readiness scores as a coloured strip. */
export function Heat({ b }: { b: Bet }) {
  return (
    <div className="grid grid-cols-6 gap-1">
      {b.ready.map((r, i) => (
        <div
          key={READY[i]!.name}
          className={cx('rounded-sm px-1 py-2 text-center font-sans text-[15px] leading-[1.2] font-bold print:[print-color-adjust:exact]', heatCls(r.s))}
          title={READY[i]!.name}
        >
          {r.s == null ? '–' : r.s}
          <small className="mt-[3px] block font-sans text-[12.5px] leading-[1.2] font-normal [overflow-wrap:anywhere]">{READY[i]!.short}</small>
        </div>
      ))}
    </div>
  );
}
