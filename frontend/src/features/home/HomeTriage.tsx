import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Link } from 'react-router';
import { TQ, triage, triageFromCode, type TriageAnswer } from '@/features/decision-grade/logic';
import { readItem, writeItem } from '@/lib/storage';
import { useHydrated } from '@/lib/useHydrated';

const SAVE_KEY = 'ascenexa-home-triage';

const READS = {
  now: 'Nothing here argues against it. A full pass will tell you whether the numbers and the readiness agree.',
  next: 'Worth pursuing, but not as it stands. Close the gaps below, or test them in the full pass.',
  park: 'The prize is not proven yet. Do not spend on building until it is.',
  reframe: 'This is a theme, not a bet. Without a boundary and an owner there is nothing to decide.',
} as const;

function loadAnswers(): TriageAnswer[] {
  const saved = readItem(SAVE_KEY, 'session');
  return saved && /^[ypn]{1,7}$/.test(saved) ? (saved.split('') as TriageAnswer[]) : [];
}

const Top = () => (
  <div className="triage-top">
    <span className="triage-name">Decision Grade</span>
    <span className="status status-free">Free tool</span>
  </div>
);

/** What a visitor without JavaScript sees (and what is pre-rendered). */
function TriageFallback() {
  return (
    <section className="triage" id="triage" aria-label="Decision Grade triage">
      <Top />
      <h2>Is your AI bet decision-grade?</h2>
      <p className="triage-count">Seven questions give you a first read in two minutes. Everything stays in your browser.</p>
      <div className="triage-foot">
        <Link className="more" to="/decision-grade">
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
      const target = card.current?.querySelector<HTMLElement>(n === 7 ? '#triage-read' : 'button, a.button');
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
    <div className="triage-ticks" aria-hidden="true">
      {Array.from({ length: 7 }, (_, i) => (
        <i key={i} className={answers[i] ?? (i === n ? 'cur' : '')} />
      ))}
    </div>
  );

  if (n < 7) {
    return (
      <section className="triage" id="triage" aria-label="Decision Grade triage" ref={card}>
        <Top />
        <p className="triage-title">Is your AI bet decision-grade?</p>
        {ticks}
        <p className="triage-count">Question {n + 1} of 7. Think of one AI idea you are weighing.</p>
        <h2 className="triage-q" id="triage-q">
          {TQ[n]![1]}
        </h2>
        <div className="triage-answers" role="group" aria-labelledby="triage-q">
          {(
            [
              ['y', 'Yes'],
              ['p', 'Partly'],
              ['n', 'No'],
            ] as const
          ).map(([k, label]) => (
            <button key={k} type="button" onClick={(e) => act(e, [...answers, k], n === 6)}>
              {label}
            </button>
          ))}
        </div>
        <div className="triage-foot">
          {n ? (
            <button type="button" className="triage-link" onClick={(e) => act(e, answers.slice(0, -1))}>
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
    <section className="triage" id="triage" aria-label="Decision Grade triage" ref={card}>
      <Top />
      <p className="triage-title">Is your AI bet decision-grade?</p>
      {ticks}
      <div className="triage-result" id="triage-read" tabIndex={-1}>
        <p className="triage-count">Your first read</p>
        <div className="stampwrap">
          <span className={'stamp v-' + read.code + (read.label.length > 9 ? ' long' : '') + (hit ? ' hit' : '')}>{read.label}</span>
        </div>
        <p>{READS[read.code]}</p>
        {read.gaps.length > 0 && (
          <ul className="triage-gaps">
            {read.gaps.slice(0, 3).map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        )}
      </div>
      <div className="actions">
        <Link className="button" to={'/decision-grade#triage=' + code}>
          Turn this read into a verdict
        </Link>
      </div>
      <div className="triage-foot">
        <button type="button" className="triage-link" onClick={(e) => act(e, [])}>
          Answer again
        </button>
        <span>A first read from your answers, not a verdict.</span>
      </div>
    </section>
  );
}
