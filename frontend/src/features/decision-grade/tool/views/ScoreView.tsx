import { useState } from 'react';
import { blank3, cleanScores, CRIT, disagreements, LENS, LENS_KEYS, lens, type LensKey } from '../../logic';
import { copyText } from '@/lib/clipboard';
import { GroupLabel, NavFoot, ProofBox, Seg, StepHead, TextField } from '../controls';
import { useBet, useTool } from '../ToolContext';
import * as t from '../ui';

const SCORE_CODE_PREFIX = 'DG1.';

export function ScoreView() {
  const b = useBet();
  const { model, setModel, update } = useTool();
  const [pasted, setPasted] = useState('');
  const [msg, setMsg] = useState('');
  const two = model.scorer === 2 && !!b.scores2;
  const set = two ? 'scores2' : 'scores';
  const m = lens(b);
  const dis = disagreements(b);

  const setScorer = (s: 1 | 2) => {
    if (s === 2 && !b.scores2) update((x) => void (x.scores2 = blank3()));
    setModel((mm) => ({ ...mm, scorer: s }));
  };

  const copyScores = async () => {
    const scores = two && b.scores2 ? b.scores2 : b.scores;
    const ok = await copyText(SCORE_CODE_PREFIX + btoa(JSON.stringify(scores)));
    setMsg(ok ? 'Score code copied. Send it to the person who owns the bet.' : 'Copy was blocked. Select the text and copy it by hand.');
  };

  // The bet with scores, sources and decisions removed: what a second scorer needs, nothing more.
  const copyInvite = async () => {
    const x = structuredClone(b);
    x.scores = blank3();
    x.scores2 = null;
    x.scorer2 = '';
    x.asks = {};
    for (const k of Object.keys(x.proof) as (keyof typeof x.proof)[]) x.proof[k] = { l: 'asm', src: '' };
    const ok = await copyText(JSON.stringify({ bets: [x], cur: x.id }));
    setMsg(ok ? 'Copied. Your colleague pastes this under Back up or restore.' : 'Copy was blocked. Select the text and copy it by hand.');
  };

  const applyScores = () => {
    try {
      const raw = JSON.parse(atob(pasted.trim().replace(/^DG1\./, ''))) as Record<string, unknown> | null;
      if (!raw || !LENS_KEYS.every((k) => Array.isArray(raw[k]) && (raw[k] as unknown[]).length === 3)) throw new Error('shape');
      const x = cleanScores(raw);
      if (!x || !LENS_KEYS.some((k) => x[k].some((n) => n != null))) throw new Error('empty');
      update((bb) => void (bb.scores2 = x));
      setMsg('');
    } catch {
      setMsg('That is not a score code. Ask your colleague to press Copy my scores and send the whole text.');
    }
  };

  const block = (k: LensKey) => (
    <section className={t.sheet} key={k}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 className={t.sheetH2}>{LENS[k][0]}</h2>
          <p className={t.smallMuted}>{LENS[k][1]}</p>
        </div>
        <span className="text-[24px] font-bold text-navy tabular-nums">{two ? '' : m[k] == null ? '–' : m[k].toFixed(1)}</span>
      </div>
      {CRIT[k].map((s, i) => {
        const d = !two && dis.find((x) => x.k === k && x.i === i);
        return (
          <div
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 border-t border-line py-3 max-[520px]:grid-cols-[minmax(0,1fr)]"
            key={s[0]}
          >
            <div>
              <div className="font-bold text-navy">
                {s[0]}
                {d && (
                  <>
                    {' '}
                    <span className={t.tagStop}>
                      Scorers: {d.a} and {d.c}
                    </span>
                  </>
                )}
              </div>
              <div className="text-[14px] text-slate">
                1 = {s[1]}. 5 = {s[2]}.
              </div>
            </div>
            <Seg
              id={`${set}.${k}.${i}`}
              name={s[0]}
              value={(two ? b.scores2! : b.scores)[k][i] ?? null}
              onChange={(v) => update((x) => void (x[set]![k][i] = v))}
            />
          </div>
        );
      })}
      {!two && <ProofBox k={k} />}
    </section>
  );

  return (
    <>
      <section className={t.sheetStack}>
        <StepHead
          n={3}
          title="Score the bet"
          mins="8 minutes"
          lede="Nine criteria, 1 to 5, where 5 is always better. Then name how you know. A score without a named source counts as assumed."
        />
        <div className="flex flex-col gap-2">
          <GroupLabel>One opinion is an opinion. Get a second.</GroupLabel>
          <div className={t.chips}>
            <button type="button" id="who1" className={t.chip(!two)} aria-pressed={!two} onClick={() => setScorer(1)}>
              First scorer
            </button>
            <button type="button" id="who2" className={t.chip(two)} aria-pressed={two} onClick={() => setScorer(2)}>
              Second scorer, scoring blind
            </button>
          </div>
          {two && (
            <>
              <div className={t.grid2}>
                <TextField
                  id="f-s2"
                  label="Who is the second scorer?"
                  placeholder="Finance business partner"
                  value={b.scorer2}
                  onChange={(v) => update((x) => void (x.scorer2 = v))}
                />
              </div>
              <p className={t.smallMuted}>
                The first scorer's numbers are hidden on this tab. Where the two differ by two points or more, the tool holds the bet until you resolve it.
              </p>
            </>
          )}
          <details>
            <summary className={`${t.small} ${t.summary}`}>Second scorer on another computer?</summary>
            <div className="mt-2.5 flex flex-col gap-2">
              <p className={t.smallMuted}>
                Send them the bet with your scores removed. They load it under Back up or restore, score it, press Copy my scores and send you the code.
              </p>
              <div className={t.row}>
                <button type="button" className={t.btn.ghostSm} onClick={() => void copyInvite()}>
                  Copy the bet without scores
                </button>
                <button type="button" className={t.btn.ghostSm} onClick={() => void copyScores()}>
                  Copy my scores
                </button>
              </div>
              <div className={t.row}>
                <input
                  type="text"
                  id="pasteScores"
                  placeholder="Paste a colleague's score code"
                  aria-label="Colleague score code"
                  className={`${t.input} max-w-[300px]`}
                  value={pasted}
                  onChange={(e) => setPasted(e.target.value)}
                />
                <button type="button" className={t.btn.ghostSm} onClick={applyScores}>
                  Add as second scorer
                </button>
                {b.scores2 && (
                  <button
                    type="button"
                    className={t.btn.ghostSm}
                    onClick={() => {
                      update((x) => {
                        x.scores2 = null;
                        x.scorer2 = '';
                      });
                      setModel((mm) => ({ ...mm, scorer: 1 }));
                    }}
                  >
                    Remove second scorer
                  </button>
                )}
              </div>
              <span id="scoreMsg" className={t.smallMuted} role="status">
                {msg}
              </span>
            </div>
          </details>
        </div>
      </section>
      {LENS_KEYS.map(block)}
      <details className={t.sheet}>
        <summary className={`${t.summary} font-semibold`}>How the verdict is decided</summary>
        <ul className={`${t.plainList} mt-3`}>
          <li>There is no weighted total. Each lens is the average of its three criteria, and each must clear its own bar.</li>
          <li>
            <b>Now</b>: Worth it at 3.5 or more; Buildable and Governable at 3.0 or more; named sources behind the scores; no scorer disagreement of two points
            or more; no readiness blocker; expected payback within 24 months.
          </li>
          <li>
            Where errors are costly, weak guardrails or evaluation hold the bet. Where failure means harm, Governable must reach 3.5 and a person must check the
            output.
          </li>
          <li>
            <b>Not this cycle</b>: Worth it below 2.5, or no payback within three years even in your high case.
          </li>
          <li>
            <b>Next</b>: worth doing, but something above is missing. <b>Park</b>: everything else. <b>Reframe</b>: no boundary or owner.
          </li>
          <li>After a Now, the tool lowers each score by one point in turn. If any single change flips the verdict, it says which.</li>
          <li>
            These bars are judgement calls by the tool's authors. They have not been calibrated against outcomes. Use the verdict to structure the discussion,
            not to end it.
          </li>
        </ul>
      </details>
      <NavFoot i={2} />
    </>
  );
}
