import { frameChecks, type Frame } from '../../logic';
import { Chips, GroupLabel, NavFoot, StepHead, TextField } from '../controls';
import { useBet, useTool } from '../ToolContext';

export function FrameView() {
  const b = useBet();
  const { update } = useTool();
  const f = b.frame;
  const product = b.type === 'product';
  const setFrame =
    <K extends keyof Frame>(k: K) =>
    (v: Frame[K]) =>
      update((x) => void (x.frame[k] = v));

  return (
    <>
      <section className="sheet stack">
        <StepHead
          n={2}
          title="Frame the bet"
          mins="4 minutes"
          lede="Write down what you answered in triage. This is what the brief will say you are deciding on."
        />
        <TextField
          id="f-org"
          label="Your organisation"
          hint="Appears on the brief. Optional."
          value={b.org}
          onChange={(v) => update((x) => void (x.org = v))}
        />
        <div className="grid2">
          <TextField
            id="f-from"
            label="It starts when"
            placeholder={product ? 'A customer opens the returns page' : 'A customer email arrives'}
            value={f.from}
            onChange={setFrame('from')}
          />
          <TextField
            id="f-to"
            label="It ends when"
            placeholder={product ? 'The customer confirms the return' : 'The agent sends the reply'}
            value={f.to}
            onChange={setFrame('to')}
          />
        </div>
        <div className="grid2">
          <TextField id="f-owner" label="Accountable owner" placeholder="Head of Claims Operations" value={f.owner} onChange={setFrame('owner')} />
          <TextField
            id="f-users"
            label={product ? 'First customers' : 'First users'}
            placeholder={product ? 'Returns customers in one market' : '42 Tier-1 agents'}
            value={f.users}
            onChange={setFrame('users')}
          />
        </div>
        <TextField id="f-kpi" label="The metric that would move" placeholder="Average handling time per email" value={f.kpi} onChange={setFrame('kpi')} />
        <div className="stack" style={{ gap: '6px' }}>
          <GroupLabel>When the AI is wrong, what happens?</GroupLabel>
          <Chips
            id="frame.wrong"
            value={f.wrong}
            options={[
              ['caught', 'Caught and corrected cheaply'],
              ['costly', 'Costly rework or an unhappy customer'],
              ['severe', 'Harm, a regulatory breach or a wrong decision'],
            ]}
            onChange={setFrame('wrong')}
          />
        </div>
        <div className="stack" style={{ gap: '6px' }}>
          <GroupLabel>Does a person check the output before it takes effect?</GroupLabel>
          <Chips
            id="frame.oversight"
            value={f.oversight}
            options={[
              ['all', 'Every output'],
              ['sample', 'A sample'],
              ['none', 'No'],
            ]}
            onChange={setFrame('oversight')}
          />
        </div>
      </section>
      <section className="sheet stack">
        <h3>Is the frame complete?</h3>
        <div className="stack" style={{ gap: '8px' }}>
          {frameChecks(b).map((c) => (
            <div className="check" key={c.k}>
              <span className={'dot ' + (c.ok ? 'ok' : c.crit ? 'no' : 'warn')}>{c.ok ? '✓' : '!'}</span>
              <span>
                <b>{c.label}</b>
                {!c.ok && (
                  <>
                    <br />
                    <span className="muted">{c.fix}</span>
                  </>
                )}
              </span>
            </div>
          ))}
        </div>
      </section>
      <NavFoot i={1} />
    </>
  );
}
