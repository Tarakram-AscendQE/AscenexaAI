import { BROAD, TQ, triage } from '../../logic';
import { Chips, GroupLabel, NavFoot, Stamp, StepHead, TextField } from '../controls';
import { useBet, useTool } from '../ToolContext';

const READS = {
  now: 'Nothing here argues against it. A full pass will tell you whether the numbers and the readiness agree.',
  next: 'Worth pursuing, but not as it stands. Close the gaps below or test them in the full pass.',
  park: 'The prize is not proven yet. Do not spend on building until it is.',
  reframe: 'This is a theme, not a bet. Without a boundary and an owner there is nothing to decide.',
} as const;

export function TriageView() {
  const b = useBet();
  const { update } = useTool();
  const t = triage(b);

  return (
    <>
      <section className="sheet stack">
        <StepHead
          n={1}
          title="Triage"
          mins="2 minutes"
          lede="Seven questions. Answer honestly and quickly. You get a first read at the end, and you can stop there."
        />
        {b.sample && <p className="note">Invented sample. Change anything.</p>}
        <TextField
          id="f-name"
          label="What is the bet?"
          hint="One workflow or one product feature, not a program."
          placeholder="First-draft replies to claims status emails"
          value={b.name}
          onChange={(v) => update((x) => void (x.name = v))}
        />
        <span>
          {BROAD.test(b.name || '') && (
            <span className="small" style={{ color: 'var(--hold)' }}>
              That name sounds like a program. A bet is one workflow or one feature inside it.
            </span>
          )}
        </span>
        <div className="stack" style={{ gap: '6px' }}>
          <GroupLabel>Where does the AI sit?</GroupLabel>
          <Chips
            id="type"
            value={b.type}
            options={[
              ['workflow', 'Inside an internal workflow'],
              ['product', 'In a product customers use'],
            ]}
            onChange={(v) => update((x) => void (x.type = v))}
          />
        </div>
        <div>
          {TQ.map(([key, question], i) => (
            <div className="tq" key={key}>
              <span>
                <span className="num muted">{i + 1}</span> {question}
              </span>
              <Chips
                id={`triage.${key}`}
                value={b.triage[key]}
                options={[
                  ['y', 'Yes'],
                  ['p', 'Partly'],
                  ['n', 'No'],
                ]}
                onChange={(v) => update((x) => void (x.triage[key] = v))}
              />
            </div>
          ))}
        </div>
      </section>
      <section className="sheet stack">
        <h3>First read</h3>
        <div className="stack">
          {t ? (
            <>
              <div>
                <Stamp v={{ code: t.code, label: t.label, stage: 'triage' }} />
              </div>
              <p>{READS[t.code]}</p>
              {t.gaps.length > 0 && (
                <ul className="plain">
                  {t.gaps.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
              )}
              <p className="small muted">This is a first read from your own answers, not a verdict.</p>
            </>
          ) : (
            <p className="muted">Answer all seven to see the read.</p>
          )}
        </div>
      </section>
      <NavFoot i={0} />
    </>
  );
}
