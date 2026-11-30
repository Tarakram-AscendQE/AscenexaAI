import { useState } from 'react';
import { caseCheck, verdict } from '../../logic';
import { Bars, Stamp } from '../controls';
import { useBet, useTool } from '../ToolContext';
import * as t from '../ui';

/** The verdict and case status beside every step. Updates as the visitor types. */
export function Rail() {
  const b = useBet();
  const { model, go } = useTool();
  const v = verdict(b);
  const cc = caseCheck(b);

  // When the verdict changes, the stamp lands again.
  const key = v.code + v.label;
  const [lastKey, setLastKey] = useState(key);
  const [hit, setHit] = useState(false);
  if (key !== lastKey) {
    setLastKey(key);
    setHit(true);
  }

  const blind = model.view === 'score' && model.scorer === 2 && !!b.scores2;
  const deep = v.stage === 'deep';

  return (
    <aside
      className="sticky top-[72px] flex flex-col gap-4 max-[900px]:static max-[900px]:order-first max-[760px]:top-0 print:hidden!"
      id="rail"
      aria-live="polite"
      aria-label="Verdict and case status"
    >
      <div className={t.railbox}>
        <span className={t.eyebrow}>{deep ? 'Verdict' : 'Triage read'}</span>
        {blind ? (
          <p className={t.smallMuted}>Hidden while the second scorer works.</p>
        ) : (
          <>
            <div className="pt-2 pb-1.5 pl-1">
              <Stamp key={key} v={v} hit={hit} />
            </div>
            {deep && (
              <>
                <Bars m={v.m} />
                <p className={t.smallMuted}>
                  Confidence {v.conf}.
                  {v.code === 'now' &&
                    (v.fragile.length ? ` Fragile: one point lower on ${v.fragile[0]!.toLowerCase()} changes it.` : ' Holds if any one score drops a point.')}
                </p>
              </>
            )}
            <ul className={t.plainList}>
              {v.why.slice(0, 3).map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </>
        )}
      </div>
      {deep ? (
        <div className={t.railbox}>
          <span className={t.eyebrow}>Case status</span>
          <b>{cc.label}</b>
          <span className={t.smallMuted}>
            {cc.met} of 8 conditions met.{cc.met < 8 ? ' Still open:' : ''}
          </span>
          {cc.items
            .filter((i) => !i.ok)
            .slice(0, 4)
            .map((x) => (
              <button
                key={x.label}
                type="button"
                className="group flex cursor-pointer items-start gap-2 border-0 bg-transparent p-0 text-left text-[14.5px] text-inherit"
                onClick={() => go(x.step)}
              >
                <span className={`${t.dot('no')} mt-px`}>!</span>
                <span className="group-hover:underline">
                  <b>{x.label}.</b> {x.fix || ''}
                </span>
              </button>
            ))}
          {cc.met === 8 && <span className={t.smallMuted}>All conditions met. The sources are still your word; expect to be asked for them.</span>}
        </div>
      ) : (
        <div className={t.railbox}>
          <span className={t.eyebrow}>Case status</span>
          <span className={t.smallMuted}>
            A decision-grade case meets eight conditions: a full frame, scores, named sources, a second scorer, a costed value range, owned readiness gaps,
            safeguards and approvers. The full pass takes you through them.
          </span>
        </div>
      )}
    </aside>
  );
}
