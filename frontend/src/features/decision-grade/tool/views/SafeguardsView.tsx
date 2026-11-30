import { RISK_NAMES, RISKS, type Guard } from '../../logic';
import { GroupLabel, NavFoot, StepHead, TextField } from '../controls';
import { useBet, useTool } from '../ToolContext';
import * as t from '../ui';

/** Risk, control and what to watch, for the risks a bet names. */
export function RiskTable({ risks, compact }: { risks: string[]; compact?: boolean }) {
  return (
    <div className={t.tablewrap}>
      <table className={t.table(compact)}>
        <thead>
          <tr>
            <th>Risk</th>
            <th>Control</th>
            <th>What to watch</th>
          </tr>
        </thead>
        <tbody>
          {risks.map((r) => (
            <tr key={r}>
              <td>{r}</td>
              <td>{RISKS[r]![0]}</td>
              <td>{RISKS[r]![1]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SafeguardsView() {
  const b = useBet();
  const { update } = useTool();
  const g = b.guard;
  const setGuard = (k: Exclude<keyof Guard, 'risks'>) => (v: string) => update((x) => void (x.guard[k] = v));
  const toggleRisk = (r: string) =>
    update((x) => {
      const i = x.guard.risks.indexOf(r);
      if (i < 0) x.guard.risks.push(r);
      else x.guard.risks.splice(i, 1);
    });

  return (
    <>
      <section className={t.sheetStack}>
        <StepHead
          n={6}
          title="Set the safeguards"
          mins="4 minutes"
          lede="Name what could go wrong, what success looks like and when you would stop. A pilot without a stop rule is a launch."
        />
        <div className="flex flex-col gap-1.5">
          <GroupLabel>Which risks apply to this bet? Pick at least two.</GroupLabel>
          <div className={t.chips}>
            {RISK_NAMES.map((r, i) => (
              <button
                key={r}
                type="button"
                id={`rk-${i}`}
                className={t.chip(g.risks.includes(r))}
                aria-pressed={g.risks.includes(r)}
                onClick={() => toggleRisk(r)}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
        {g.risks.length > 0 && (
          <>
            <RiskTable risks={g.risks} />
            <p className={t.smallMuted}>Starting controls. Adapt them with your risk team.</p>
          </>
        )}
        <TextField
          id="g-target"
          label="Target: what result would make you scale it?"
          placeholder={(b.frame.kpi || 'Handling time') + ' from X to Y within three months'}
          value={g.target}
          onChange={setGuard('target')}
        />
        <TextField
          id="g-pause"
          label="Stop rule: what result would make you pause it?"
          placeholder="More than 1 in 20 outputs needs a factual correction"
          value={g.pause}
          onChange={setGuard('pause')}
        />
        <TextField id="g-owner" label="Who watches these and can pull the plug?" placeholder="Quality lead" value={g.owner} onChange={setGuard('owner')} />
      </section>
      <NavFoot i={5} />
    </>
  );
}
