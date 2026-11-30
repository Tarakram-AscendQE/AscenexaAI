import { BROAD, TQ, triage } from '../../logic';
import { Chips, GroupLabel, NavFoot, Stamp, StepHead, TextField } from '../controls';
import { useBet, useTool } from '../ToolContext';
import * as t from '../ui';

const READS = {
  now: 'Nothing here argues against it. A full pass will tell you whether the numbers and the readiness agree.',
  next: 'Worth pursuing, but not as it stands. Close the gaps below or test them in the full pass.',
  park: 'The prize is not proven yet. Do not spend on building until it is.',
  reframe: 'This is a theme, not a bet. Without a boundary and an owner there is nothing to decide.',
} as const;

export function TriageView() {
  const b = useBet();
  const { update } = useTool();
  const read = triage(b);

  return (
    <>
      <section className={t.sheetStack}>
        <StepHead
          n={1}
          title="Triage"
          mins="2 minutes"
          lede="Seven questions. Answer honestly and quickly. You get a first read at the end, and you can stop there."
        />
        {b.sample && <p className={t.note}>Invented sample. Change anything.</p>}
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
            <span className={`${t.small} text-hold`}>That name sounds like a program. A bet is one workflow or one feature inside it.</span>
          )}
        </span>
        <div className="flex flex-col gap-1.5">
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
            <div
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-t border-line py-[13px] max-[560px]:grid-cols-[minmax(0,1fr)]"
              key={key}
            >
              <span>
                <span className="text-slate tabular-nums">{i + 1}</span> {question}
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
      <section className={t.sheetStack}>
        <h3 className={t.sheetH3}>First read</h3>
        <div className={t.stack}>
          {read ? (
            <>
              <div>
                <Stamp v={{ code: read.code, label: read.label, stage: 'triage' }} />
              </div>
              <p>{READS[read.code]}</p>
              {read.gaps.length > 0 && (
                <ul className={t.plainList}>
                  {read.gaps.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
              )}
              <p className={t.smallMuted}>This is a first read from your own answers, not a verdict.</p>
            </>
          ) : (
            <p className={t.muted}>Answer all seven to see the read.</p>
          )}
        </div>
      </section>
      <NavFoot i={0} />
    </>
  );
}
