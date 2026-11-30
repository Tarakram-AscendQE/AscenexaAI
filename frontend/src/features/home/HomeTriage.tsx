import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Link } from 'react-router';
import { actions, buttons, more } from '@/components/ui/classes';
import { Stamp } from '@/components/ui/Stamp';
import { Status } from '@/components/ui/Status';
import { TQ, triage, triageFromCode, type TriageAnswer } from '@/features/decision-grade/logic';
import { cx } from '@/lib/cx';
import { readItem, writeItem } from '@/lib/storage';
import { useHydrated } from '@/lib/useHydrated';

const SAVE_KEY = 'ascenexa-home-triage';

const READS = {
  now: 'Nothing here argues against it. A full pass will tell you whether the numbers and the readiness agree.',
  next: 'Worth pursuing, but not as it stands. Close the gaps below, or test them in the full pass.',
  park: 'The prize is not proven yet. Do not spend on building until it is.',
  reframe: 'This is a theme, not a bet. Without a boundary and an owner there is nothing to decide.',
} as const;

/** A white card on the navy hero: light theme inside. */
const CARD = 'theme-light flex min-h-[408px] flex-col gap-4.5 rounded-[10px] bg-white p-7 text-ink shadow-[0_24px_60px_rgba(4,12,20,.45)] max-[440px]:p-5.5';
/** The card's headings (v1 sized every h2 in the card this way, the question included). */
const HEADING = 'text-[25px] leading-[1.15] tracking-[-.02em]';
const COUNT = 'text-[15px] text-slate tabular-nums';
const FOOT = 'mt-auto flex items-center justify-between gap-3 text-[14.5px] text-slate';
const LINK_BUTTON = 'border-0 bg-transparent p-0 text-[15px] font-bold text-green underline underline-offset-4';
const TICK: Record<TriageAnswer | 'cur' | '', string> = { y: 'bg-green', p: 'bg-ochre', n: 'bg-stop', cur: 'bg-navy', '': 'bg-line' };

function loadAnswers(): TriageAnswer[] {
  const saved = readItem(SAVE_KEY, 'session');
  return saved && /^[ypn]{1,7}$/.test(saved) ? (saved.split('') as TriageAnswer[]) : [];
}

const Top = () => (
  <div className="flex items-center justify-between gap-3">
    <span className="text-[16px] font-bold text-navy">Decision Grade</span>
    <Status kind="free">Free tool</Status>
  </div>
);

/** What a visitor without JavaScript sees (and what is pre-rendered). */
function TriageFallback() {
  return (
    <section className={CARD} id="triage" aria-label="Decision Grade triage">
      <Top />
      <h2 className={HEADING}>Is your AI bet decision-grade?</h2>
      <p className={COUNT}>Seven questions give you a first read in two minutes. Everything stays in your browser.</p>
      <div className={FOOT}>
        <Link className={more} to="/decision-grade">
          Open Decision Grade
        </Link>
      </div>
    </section>
  );
}

/** The seven triage questions in the home-page hero, scored by the tool's own rules. */
export function HomeTriage() {
  const hydrated = useHydrated();
  return hydrated ? <InteractiveTriage /> : <TriageFallback />;
}

function InteractiveTriage() {
  const [answers, setAnswers] = useState<TriageAnswer[]>(loadAnswers);
  const [hit, setHit] = useState(false);
  const focusAfter = useRef(false);
  const card = useRef<HTMLElement>(null);
  const n = answers.length;

  useEffect(() => {
    writeItem(SAVE_KEY, answers.join(''), 'session');
    if (focusAfter.current) {
      focusAfter.current = false;
      const target = card.current?.querySelector<HTMLElement>(n === 7 ? '#triage-read' : 'button, a');
      target?.focus({ preventScroll: true });
    }
  }, [answers, n]);

  // Keyboard users keep their place: after each answer, focus moves to the next control.
  const act = (e: MouseEvent, next: TriageAnswer[], completes = false) => {
    focusAfter.current = e.detail === 0;
    setHit(completes);
    setAnswers(next);
  };

  const ticks = (
    <div className="grid grid-cols-7 gap-[5px]" aria-hidden="true">
      {Array.from({ length: 7 }, (_, i) => (
        <i key={i} className={cx('h-1.5 rounded-[3px]', TICK[answers[i] ?? (i === n ? 'cur' : '')])} />
      ))}
    </div>
  );

  if (n < 7) {
    return (
      <section className={CARD} id="triage" aria-label="Decision Grade triage" ref={card}>
        <Top />
        <p className="text-[16px] text-slate">Is your AI bet decision-grade?</p>
        {ticks}
        <p className={COUNT}>Question {n + 1} of 7. Think of one AI idea you are weighing.</p>
        <h2 className={cx(HEADING, 'min-h-[86px]')} id="triage-q">
          {TQ[n]![1]}
        </h2>
        <div className="grid grid-cols-3 gap-2.5" role="group" aria-labelledby="triage-q">
          {(
            [
              ['y', 'Yes'],
              ['p', 'Partly'],
              ['n', 'No'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              className="rounded-md border-2 border-navy bg-white px-2 py-[13px] text-[17px] font-bold text-navy hover:bg-navy hover:text-white"
              onClick={(e) => act(e, [...answers, k], n === 6)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className={FOOT}>
          {n ? (
            <button type="button" className={LINK_BUTTON} onClick={(e) => act(e, answers.slice(0, -1))}>
              Back
            </button>
          ) : (
            <span />
          )}
          <span>Nothing you answer is sent anywhere.</span>
        </div>
      </section>
    );
  }

  const code = answers.join('');
  const read = triage({ triage: triageFromCode(code) ?? {} })!;
  return (
    <section className={CARD} id="triage" aria-label="Decision Grade triage" ref={card}>
      <Top />
      <p className="text-[16px] text-slate">Is your AI bet decision-grade?</p>
      {ticks}
      <div className="flex flex-col gap-3.5 focus:outline-none [&_p]:text-[16.5px]" id="triage-read" tabIndex={-1}>
        <p className={COUNT}>Your first read</p>
        <div className="pt-2.5 pb-1.5 pl-1.5">
          <Stamp code={read.code} label={read.label} hit={hit} />
        </div>
        <p>{READS[read.code]}</p>
        {read.gaps.length > 0 && (
          <ul className="flex flex-col gap-1.5 text-[15.5px] text-slate">
            {read.gaps.slice(0, 3).map((g) => (
              <li key={g} className="relative pl-4 before:absolute before:top-[.68em] before:left-0 before:h-0.5 before:w-[7px] before:bg-slate">
                {g}
              </li>
            ))}
          </ul>
        )}
      </div>
      {/* v1's hero rule (.hero-home .actions) also spaced this row: 34px above. */}
      <div className={cx(actions, 'mt-8.5')}>
        <Link className={buttons.navy} to={'/decision-grade#triage=' + code}>
          Turn this read into a verdict
        </Link>
      </div>
      <div className={FOOT}>
        <button type="button" className={LINK_BUTTON} onClick={(e) => act(e, [])}>
          Answer again
        </button>
        <span>A first read from your answers, not a verdict.</span>
      </div>
    </section>
  );
}
