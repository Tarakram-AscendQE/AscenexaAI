import { caseCheck, formatMoney, MAX_OWN_BETS, payText, valueCalc, VERD, verdict, type VerdictCode } from '../../logic';
import { ownBetCount } from '../model';
import { useTool } from '../ToolContext';

const X = (x: number) => 40 + (x - 1) * 65;
const Y = (y: number) => 250 - (y - 1) * 55;
const COLOUR: Record<VerdictCode, string> = {
  now: 'var(--go)',
  next: 'var(--hold)',
  park: 'var(--park)',
  reject: 'var(--stop)',
  reframe: 'var(--stop)',
  none: 'var(--muted)',
};
const n1 = (x: number | null) => (x == null ? '–' : x.toFixed(1));

/** All bets side by side: a worth-it/buildable chart and a table. */
export function CompareView() {
  const { model, go, openBet, newBet, openBackup } = useTool();

  if (!model.bets.length)
    return (
      <section className="sheet stack">
        <h2>Compare bets</h2>
        <p className="muted">Nothing to compare yet. Open a sample or start a bet.</p>
        <div>
          <button type="button" className="btn" onClick={() => go('home')}>
            Go to start
          </button>
        </div>
      </section>
    );

  const rows = model.bets.map((b, i) => ({ b, i, v: verdict(b), g: caseCheck(b), c: valueCalc(b) }));
  const nows = rows.filter((r) => r.v.code === 'now' && r.v.stage === 'deep').length;

  return (
    <section className="sheet stack">
      <h2>Compare bets</h2>
      <p className="lede">A portfolio with eight top priorities has none. Aim for no more than three Now bets.</p>
      {nows > 3 && <div className="flag bad">You have {nows} Now bets. Pick the three you can staff and move the rest to Next.</div>}
      <div className="row" style={{ alignItems: 'flex-start', gap: '28px' }}>
        <svg viewBox="0 0 320 290" role="img" aria-label="Worth it against buildable" style={{ width: '100%', maxWidth: '440px', fontFamily: 'var(--mono)' }}>
          <rect x="40" y="30" width="260" height="220" fill="var(--wash)" />
          <rect x={X(3)} y="30" width={X(5) - X(3)} height={Y(3.5) - 30} fill="var(--go-bg)" />
          {[1, 2, 3, 4, 5].map((n) => (
            <g key={n}>
              <text x={X(n)} y="268" textAnchor="middle" fontSize="12" fill="var(--muted)">
                {n}
              </text>
              <text x="28" y={Y(n) + 4} textAnchor="end" fontSize="12" fill="var(--muted)">
                {n}
              </text>
            </g>
          ))}
          <text x="170" y="286" textAnchor="middle" fontSize="12" fill="var(--muted)">
            Buildable
          </text>
          <text x="40" y="20" fontSize="12" fill="var(--muted)">
            Worth it
          </text>
          {rows
            .filter((r) => r.v.m.w != null && r.v.m.b != null)
            .map((r) => (
              <g key={r.b.id}>
                <circle cx={X(r.v.m.b!)} cy={Y(r.v.m.w!)} r="13" fill={COLOUR[r.v.code]} />
                <text x={X(r.v.m.b!)} y={Y(r.v.m.w!) + 4.5} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--sheet)">
                  {r.i + 1}
                </text>
              </g>
            ))}
        </svg>
        <p className="small muted" style={{ maxWidth: '30ch' }}>
          Each numbered dot is a fully scored bet, coloured by verdict. The shaded corner is where a bet is both worth it and buildable.
        </p>
      </div>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Bet</th>
              <th>Verdict</th>
              <th className="num">Worth</th>
              <th className="num">Build</th>
              <th className="num">Govern</th>
              <th>Confidence</th>
              <th className="num">12-month net</th>
              <th>Payback</th>
              <th>Case</th>
              <th>
                <span className="vh">Open</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.b.id}>
                <td className="num">{r.i + 1}</td>
                <td>{r.b.name || 'Untitled bet'}</td>
                <td>
                  <b className={'v-' + r.v.code}>{r.v.stage === 'triage' && r.v.label ? 'Triage: ' + r.v.label : VERD[r.v.code]}</b>
                </td>
                <td className="num">{n1(r.v.m.w)}</td>
                <td className="num">{n1(r.v.m.b)}</td>
                <td className="num">{n1(r.v.m.g)}</td>
                <td>{r.v.stage === 'deep' ? r.v.conf : '–'}</td>
                <td className="num">{r.c.ok ? formatMoney(r.c.net[1], r.b.value.cur) : '–'}</td>
                <td>{r.c.ok ? payText(r.c.pay[1]) : '–'}</td>
                <td>{r.g.label}</td>
                <td>
                  <button type="button" className="btn ghost sm" onClick={() => openBet(r.b.id)}>
                    Open
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="row">
        {ownBetCount(model) < MAX_OWN_BETS ? (
          <button type="button" className="btn" onClick={newBet}>
            Add a bet
          </button>
        ) : (
          <span className="small muted">Five of your own bets is the limit. Delete one to add another.</span>
        )}
        <button type="button" className="btn ghost" onClick={openBackup}>
          Back up or restore
        </button>
      </div>
    </section>
  );
}
