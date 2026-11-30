import { useState } from 'react';
import { caseCheck, verdict } from '../../logic';
import { Bars, Stamp } from '../controls';
import { useBet, useTool } from '../ToolContext';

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
    <aside className="rail" id="rail" aria-live="polite" aria-label="Verdict and case status">
      <div className="railbox">
        <span className="eyebrow">{deep ? 'Verdict' : 'Triage read'}</span>
        {blind ? (
          <p className="small muted">Hidden while the second scorer works.</p>
        ) : (
          <>
            <div className="stampwrap">
              <Stamp key={key} v={v} hit={hit} />
            </div>
            {deep && (
              <>
                <Bars m={v.m} />
                <p className="small muted">
                  Confidence {v.conf}.
                  {v.code === 'now' &&
                    (v.fragile.length ? ` Fragile: one point lower on ${v.fragile[0]!.toLowerCase()} changes it.` : ' Holds if any one score drops a point.')}
                </p>
              </>
            )}
            <ul className="plain">
              {v.why.slice(0, 3).map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </>
        )}
      </div>
      {deep ? (
        <div className="railbox">
          <span className="eyebrow">Case status</span>
          <b>{cc.label}</b>
          <span className="small muted">
            {cc.met} of 8 conditions met.{cc.met < 8 ? ' Still open:' : ''}
          </span>
          {cc.items
            .filter((i) => !i.ok)
            .slice(0, 4)
            .map((x) => (
              <button key={x.label} type="button" className="req" onClick={() => go(x.step)}>
                <span className="dot no" style={{ marginTop: '1px' }}>
                  !
                </span>
                <span className="tx">
                  <b>{x.label}.</b> {x.fix || ''}
                </span>
              </button>
            ))}
          {cc.met === 8 && <span className="small muted">All conditions met. The sources are still your word; expect to be asked for them.</span>}
        </div>
      ) : (
        <div className="railbox">
          <span className="eyebrow">Case status</span>
          <span className="small muted">
            A decision-grade case meets eight conditions: a full frame, scores, named sources, a second scorer, a costed value range, owned readiness gaps,
            safeguards and approvers. The full pass takes you through them.
          </span>
        </div>
      )}
    </aside>
  );
}
