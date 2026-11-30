import { READY } from '../../logic';
import { Heat, NavFoot, ProofBox, Seg, StepHead } from '../controls';
import { useBet, useTool } from '../ToolContext';

export function ReadinessView() {
  const b = useBet();
  const { update } = useTool();

  return (
    <>
      <section className="sheet stack">
        <StepHead
          n={5}
          title="Check readiness"
          mins="5 minutes"
          lede="Six conditions this bet needs. Score what is true today, not what is planned. A 3 is a workable start. The scores are never averaged, because one blocker outweighs five strengths."
        />
        <div>
          <Heat b={b} />
        </div>
      </section>
      <section className="sheet">
        {READY.map((d, i) => {
          const r = b.ready[i]!;
          return (
            <div key={d.name} className="rd" style={i === 0 ? { borderTop: 0, paddingTop: 0 } : undefined}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{d.name}</div>
                  <div className="small muted">{d.question}</div>
                </div>
                <Seg id={`ready.${i}.s`} name={d.name} value={r.s} onChange={(s) => update((x) => void (x.ready[i]!.s = s))} />
              </div>
              <div className="small muted">
                1 = {d.at1}. 3 = {d.at3}. 5 = {d.at5}.
              </div>
              {r.s != null && r.s <= 3 && (
                <div className={r.s <= 2 ? 'flag bad' : 'flag'}>
                  <b>{r.s === 1 ? 'Blocker. ' : r.s === 2 ? 'Fix before starting. ' : 'Fix as you scale. '}</b>
                  {d.fix(b)}
                  <div style={{ marginTop: '8px', maxWidth: '340px' }}>
                    <input
                      type="text"
                      id={`ro-${i}`}
                      value={r.owner}
                      placeholder="Who owns this fix?"
                      aria-label="Owner of this fix"
                      onChange={(e) => {
                        const owner = e.target.value.slice(0, 240);
                        update((x) => void (x.ready[i]!.owner = owner));
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
        <ProofBox k="ready" />
      </section>
      <NavFoot i={4} />
    </>
  );
}
