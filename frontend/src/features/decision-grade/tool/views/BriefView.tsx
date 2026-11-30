import { useState, type ChangeEvent } from 'react';
import { Link } from 'react-router';
import {
  buildAsks,
  caseCheck,
  CLAIM_KEYS,
  CLAIMS,
  disagreements,
  eff,
  formatMoney,
  hasSecond,
  mustProve,
  okLogo,
  PROOF,
  READY,
  readiness,
  valueCalc,
  verdict,
  type AskKey,
} from '../../logic';
import { copyText } from '@/lib/clipboard';
import { BRAND, briefText, nextSteps, PRODUCT, recLine } from '../brief';
import { Bars, Heat, NavFoot, Stamp } from '../controls';
import { useBet, useTool } from '../ToolContext';
import { RiskTable } from './SafeguardsView';
import { ValueRange } from './ValueView';

const WRONG = {
  caught: 'Caught and corrected cheaply',
  costly: 'Costly rework or an unhappy customer',
  severe: 'Harm, a regulatory breach or a wrong decision',
} as const;
const OVERSIGHT = { all: 'A person checks every output', sample: 'A person checks a sample', none: 'No human check' } as const;
const MAX_LOGO_BYTES = 300_000;

export function BriefView() {
  const b = useBet();
  const { model, setModel, update, notify } = useTool();
  const [copied, setCopied] = useState('');
  const v = verdict(b);
  const cc = caseCheck(b);
  const c = valueCalc(b);
  const rd = readiness(b);
  const f = b.frame;
  const g = b.guard;
  const asks = buildAsks(b);
  const mp = mustProve(b);
  const dis = disagreements(b);
  const steps = nextSteps(b, v);

  const copyBrief = async () => setCopied((await copyText(briefText(b))) ? 'Copied.' : 'Copy was blocked. Select the text and copy it by hand.');

  const onLogo = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_LOGO_BYTES) return notify({ title: 'That image is too large', body: 'Use a logo under 300 KB.' });
    const r = new FileReader();
    r.onload = () => {
      if (okLogo(r.result)) {
        const logo = r.result;
        setModel((m) => ({ ...m, logo }));
      } else notify({ title: 'That file is not a supported image', body: 'Use a PNG, JPEG, WebP, GIF or SVG logo.' });
    };
    r.readAsDataURL(file);
  };

  const setAsk = (k: AskKey, field: 'who' | 'delay', value: string) =>
    update((x) => {
      const a = (x.asks[k] ??= { who: '', delay: '' });
      a[field] = value.slice(0, 240);
    });

  return (
    <>
      <div className="row noprint" style={{ justifyContent: 'space-between' }}>
        <div className="row">
          <button type="button" className="btn" onClick={() => window.print()}>
            Print or save as PDF
          </button>
          <button type="button" className="btn ghost" onClick={() => void copyBrief()}>
            Copy brief as text
          </button>
          <span id="copied" className="small muted" role="status">
            {copied}
          </span>
        </div>
        <span className="row">
          <label className="btn ghost sm" htmlFor="logoIn" style={{ cursor: 'pointer' }}>
            {model.logo ? 'Change logo' : 'Add your logo'}
            <input id="logoIn" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" className="vh" onChange={onLogo} />
          </label>
          {model.logo && (
            <button type="button" className="btn ghost sm" onClick={() => setModel((m) => ({ ...m, logo: '' }))}>
              Remove logo
            </button>
          )}
        </span>
      </div>

      <article className="brief" id="briefSheet">
        <div className="head">
          <div className="stack" style={{ gap: '6px' }}>
            {okLogo(model.logo) && <img className="logo" alt="" src={model.logo} />}
            <span className="eyebrow">AI initiative decision brief{b.org ? ' / ' + b.org : ''}</span>
            <h2>{b.name || 'Untitled initiative'}</h2>
            <span className="small muted">
              {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
              {b.sample ? ' / Invented sample' : ''}
            </span>
          </div>
          <div style={{ padding: '8px 8px 0 0' }}>
            <Stamp v={v} />
          </div>
        </div>

        <section>
          <h3>Recommendation</h3>
          <p style={{ fontSize: '17px', fontWeight: 700 }}>{recLine(b, v)}</p>
          <ul className="plain" style={{ marginTop: '8px' }}>
            {v.why.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          {v.fragile.length > 0 ? (
            <p className="small" style={{ marginTop: '10px' }}>
              <b>This verdict is fragile.</b> One point lower on {v.fragile.slice(0, 3).join(', ').toLowerCase()} would change it.
            </p>
          ) : (
            v.code === 'now' && (
              <p className="small muted" style={{ marginTop: '10px' }}>
                The verdict holds if any single score is one point lower.
              </p>
            )
          )}
          {v.unlock.length > 0 && v.code !== 'now' && (
            <p className="small" style={{ marginTop: '10px' }}>
              <b>What would change it:</b> {v.unlock.slice(0, 3).join(' ')}
            </p>
          )}
        </section>

        <div className="two">
          <section>
            <h3>The initiative</h3>
            <dl className="kv">
              <dt>Type</dt>
              <dd>{b.type === 'product' ? 'AI in a customer-facing product' : 'AI inside an internal workflow'}</dd>
              <dt>Starts when</dt>
              <dd>{f.from || 'Not stated'}</dd>
              <dt>Ends when</dt>
              <dd>{f.to || 'Not stated'}</dd>
              <dt>Owner</dt>
              <dd>{f.owner || 'Not named'}</dd>
              <dt>First users</dt>
              <dd>{f.users || 'Not stated'}</dd>
              <dt>Metric</dt>
              <dd>{f.kpi || 'Not stated'}</dd>
              <dt>If it is wrong</dt>
              <dd>{f.wrong ? WRONG[f.wrong] : 'Not stated'}</dd>
              <dt>Oversight</dt>
              <dd>{f.oversight ? OVERSIGHT[f.oversight] : 'Not stated'}</dd>
            </dl>
          </section>
          <section>
            <h3>Scores</h3>
            <Bars m={v.m} />
            <p className="small muted" style={{ marginTop: '8px' }}>
              Each lens is the average of three criteria scored 1 to 5.{' '}
              {hasSecond(b)
                ? 'Scored by two people' +
                  (b.scorer2 ? ' (second: ' + b.scorer2 + ')' : '') +
                  (dis.length ? '; they disagree on ' + dis.map((d) => d.name.toLowerCase()).join(', ') + '.' : ', with no material disagreement.')
                : 'Scored by one person only.'}{' '}
              Confidence: {v.conf}.
            </p>
            <h3 style={{ marginTop: '16px' }}>Value after twelve months</h3>
            {c.ok ? (
              <>
                <ValueRange b={b} compact />
                <p className="small muted" style={{ marginTop: '8px' }}>
                  Net of {formatMoney(b.value.build || 0, b.value.cur)} to build and {formatMoney(b.value.run || 0, b.value.cur)} a month to run. Payback shown
                  under each case. Value confidence: {c.conf}.
                </p>
              </>
            ) : (
              <p className="small muted">Value has not been sized.</p>
            )}
          </section>
        </div>

        <section>
          <h3>Readiness</h3>
          <Heat b={b} />
          {rd.gaps.length ? (
            <ul className="plain" style={{ marginTop: '10px' }}>
              {rd.gaps.map((i) => (
                <li key={i}>
                  <b>
                    {READY[i]!.name} ({b.ready[i]!.s})
                  </b>
                  : {READY[i]!.fix(b)} {b.ready[i]!.s! <= 2 ? 'Before starting.' : 'As you scale.'} Owner: {b.ready[i]!.owner || 'not assigned'}.
                </li>
              ))}
            </ul>
          ) : (
            <p className="small muted" style={{ marginTop: '8px' }}>
              {rd.scored ? 'No gaps at 3 or below.' : 'Readiness has not been scored.'}
            </p>
          )}
        </section>

        <section>
          <h3>Risks and controls</h3>
          {g.risks.length ? <RiskTable risks={g.risks} /> : <p className="small muted">No risks have been named.</p>}
          <dl className="kv" style={{ marginTop: '10px' }}>
            <dt>Target</dt>
            <dd>{g.target || 'Not set'}</dd>
            <dt>Stop rule</dt>
            <dd>{g.pause || 'Not set'}</dd>
            <dt>Watched by</dt>
            <dd>{g.owner || 'Not named'}</dd>
          </dl>
        </section>

        <div className="two">
          <section>
            <h3>Evidence register</h3>
            <div className="tablewrap">
              <table>
                <tbody>
                  {CLAIM_KEYS.map((k) => {
                    const e = eff(b.proof[k]);
                    return (
                      <tr key={k}>
                        <td>{CLAIMS[k]}</td>
                        <td>
                          <b>{PROOF[e][0]}</b>
                        </td>
                        <td>{e === 'asm' ? 'No source named' : b.proof[k].src}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="small muted" style={{ marginTop: '6px' }}>
              Sources are declared by the author and have not been audited.
            </p>
          </section>
          <section>
            <h3>What the first build must prove</h3>
            {mp.length ? (
              <ul className="plain">
                {mp.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            ) : (
              <p className="small muted">Nothing outstanding. Every claim has a source, and a target and stop rule are set.</p>
            )}
          </section>
        </div>

        <section>
          <h3>Decisions required</h3>
          {asks.length ? (
            asks.map((a, i) => (
              <div className="ask" key={a.k}>
                <span className="num">{i + 1}</span>
                <div>
                  <div style={{ fontWeight: 700 }}>{a.t}</div>
                  <div className="inp">
                    <input
                      type="text"
                      id={`ak-${a.k}-who`}
                      value={a.who}
                      placeholder="Who approves?"
                      aria-label="Approver"
                      onChange={(e) => setAsk(a.k, 'who', e.target.value)}
                    />
                    <input
                      type="text"
                      id={`ak-${a.k}-delay`}
                      value={a.delay}
                      placeholder="What does a delay cost?"
                      aria-label="Cost of delay"
                      onChange={(e) => setAsk(a.k, 'delay', e.target.value)}
                    />
                  </div>
                  {/* Shown only in print, where the inputs are hidden. */}
                  <div className="pv">
                    Approver: {a.who.trim() || 'not named'}. Cost of delay: {a.delay.trim() || 'not stated'}.
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="small muted">Finish the scoring to generate the decisions.</p>
          )}
        </section>

        <p className="small muted">
          Case status: <b>{cc.label}</b>, {cc.met} of 8 conditions met. This brief is a structured self-assessment built from the author’s inputs. Prepared with{' '}
          {PRODUCT} by {BRAND}.
        </p>
      </article>

      <aside className="next noprint" aria-label={`Where ${BRAND} could help`}>
        <div className="stack" style={{ gap: '6px' }}>
          <h3>Where {BRAND} could help</h3>
          <p className="small muted">Optional. The brief stands on its own, and nothing on this page is sent to us.</p>
        </div>
        <div className="nextgrid">
          {steps.map((x) => (
            <Link key={x.to} className="nextcard" to={x.to}>
              <span className="tag">{x.status}</span>
              <b>{x.title}</b>
              <span className="small muted">{x.why}</span>
            </Link>
          ))}
        </div>
        <div>
          <Link className="btn ghost" to="/contact?topic=decision-grade">
            Talk through this bet with us
          </Link>
        </div>
      </aside>
      <NavFoot i={6} />
    </>
  );
}
