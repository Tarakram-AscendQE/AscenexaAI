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
import * as t from '../ui';

const WRONG = {
  caught: 'Caught and corrected cheaply',
  costly: 'Costly rework or an unhappy customer',
  severe: 'Harm, a regulatory breach or a wrong decision',
} as const;
const OVERSIGHT = { all: 'A person checks every output', sample: 'A person checks a sample', none: 'No human check' } as const;
const MAX_LOGO_BYTES = 300_000;
const BRIEF_H3 = 'mb-2.5 border-b border-line pb-1.5 text-[14px] font-bold text-green';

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
      <div className={`${t.row} justify-between print:hidden!`}>
        <div className={t.row}>
          <button type="button" className={t.btn.primary} onClick={() => window.print()}>
            Print or save as PDF
          </button>
          <button type="button" className={t.btn.ghost} onClick={() => void copyBrief()}>
            Copy brief as text
          </button>
          <span id="copied" className={t.smallMuted} role="status">
            {copied}
          </span>
        </div>
        <span className={t.row}>
          <label className={`${t.btn.ghostSm} ${t.labelBtnFocus}`} htmlFor="logoIn">
            {model.logo ? 'Change logo' : 'Add your logo'}
            <input id="logoIn" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" className="sr-only" onChange={onLogo} />
          </label>
          {model.logo && (
            <button type="button" className={t.btn.ghostSm} onClick={() => setModel((m) => ({ ...m, logo: '' }))}>
              Remove logo
            </button>
          )}
        </span>
      </div>

      <article
        className="flex flex-col gap-5 rounded-lg border border-t-[5px] border-line border-t-navy bg-white p-9 text-ink max-[560px]:p-5.5 print:block print:rounded-none print:border-0 print:border-t-4 print:border-t-navy print:px-0 print:pt-3.5 print:pb-0 print:[&_section]:break-inside-avoid print:[&>*:not(p)]:mb-4"
        id="briefSheet"
      >
        <div className="flex items-start justify-between gap-6 max-[560px]:flex-col-reverse [&>div:first-child]:min-w-0">
          <div className="flex flex-col gap-1.5">
            {okLogo(model.logo) && <img className="max-h-11 max-w-[180px]" alt="" src={model.logo} />}
            <span className={t.eyebrow}>AI initiative decision brief{b.org ? ' / ' + b.org : ''}</span>
            <h2 className="text-[27px] leading-[1.15] tracking-[-.02em] print:text-[22px]">{b.name || 'Untitled initiative'}</h2>
            <span className={t.smallMuted}>
              {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
              {b.sample ? ' / Invented sample' : ''}
            </span>
          </div>
          <div className="pt-2 pr-2">
            <Stamp v={v} />
          </div>
        </div>

        <section>
          <h3 className={BRIEF_H3}>Recommendation</h3>
          <p className="text-[17px] font-bold">{recLine(b, v)}</p>
          <ul className={`${t.plainList} mt-2`}>
            {v.why.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          {v.fragile.length > 0 ? (
            <p className={`${t.small} mt-2.5`}>
              <b>This verdict is fragile.</b> One point lower on {v.fragile.slice(0, 3).join(', ').toLowerCase()} would change it.
            </p>
          ) : (
            v.code === 'now' && <p className={`${t.smallMuted} mt-2.5`}>The verdict holds if any single score is one point lower.</p>
          )}
          {v.unlock.length > 0 && v.code !== 'now' && (
            <p className={`${t.small} mt-2.5`}>
              <b>What would change it:</b> {v.unlock.slice(0, 3).join(' ')}
            </p>
          )}
        </section>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5.5 print:gap-[18px]">
          <section>
            <h3 className={BRIEF_H3}>The initiative</h3>
            <dl className={t.kv}>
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
            <h3 className={BRIEF_H3}>Scores</h3>
            <Bars m={v.m} />
            <p className={`${t.smallMuted} mt-2`}>
              Each lens is the average of three criteria scored 1 to 5.{' '}
              {hasSecond(b)
                ? 'Scored by two people' +
                  (b.scorer2 ? ' (second: ' + b.scorer2 + ')' : '') +
                  (dis.length ? '; they disagree on ' + dis.map((d) => d.name.toLowerCase()).join(', ') + '.' : ', with no material disagreement.')
                : 'Scored by one person only.'}{' '}
              Confidence: {v.conf}.
            </p>
            <h3 className={`${BRIEF_H3} mt-4`}>Value after twelve months</h3>
            {c.ok ? (
              <>
                <ValueRange b={b} compact />
                <p className={`${t.smallMuted} mt-2`}>
                  Net of {formatMoney(b.value.build || 0, b.value.cur)} to build and {formatMoney(b.value.run || 0, b.value.cur)} a month to run. Payback shown
                  under each case. Value confidence: {c.conf}.
                </p>
              </>
            ) : (
              <p className={t.smallMuted}>Value has not been sized.</p>
            )}
          </section>
        </div>

        <section>
          <h3 className={BRIEF_H3}>Readiness</h3>
          <Heat b={b} />
          {rd.gaps.length ? (
            <ul className={`${t.plainList} mt-2.5`}>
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
            <p className={`${t.smallMuted} mt-2`}>{rd.scored ? 'No gaps at 3 or below.' : 'Readiness has not been scored.'}</p>
          )}
        </section>

        <section>
          <h3 className={BRIEF_H3}>Risks and controls</h3>
          {g.risks.length ? <RiskTable risks={g.risks} compact /> : <p className={t.smallMuted}>No risks have been named.</p>}
          <dl className={`${t.kv} mt-2.5`}>
            <dt>Target</dt>
            <dd>{g.target || 'Not set'}</dd>
            <dt>Stop rule</dt>
            <dd>{g.pause || 'Not set'}</dd>
            <dt>Watched by</dt>
            <dd>{g.owner || 'Not named'}</dd>
          </dl>
        </section>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5.5 print:gap-[18px]">
          <section>
            <h3 className={BRIEF_H3}>Evidence register</h3>
            <div className={t.tablewrap}>
              <table className={t.table(true)}>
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
            <p className={`${t.smallMuted} mt-1.5`}>Sources are declared by the author and have not been audited.</p>
          </section>
          <section>
            <h3 className={BRIEF_H3}>What the first build must prove</h3>
            {mp.length ? (
              <ul className={t.plainList}>
                {mp.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            ) : (
              <p className={t.smallMuted}>Nothing outstanding. Every claim has a source, and a target and stop rule are set.</p>
            )}
          </section>
        </div>

        <section>
          <h3 className={BRIEF_H3}>Decisions required</h3>
          {asks.length ? (
            asks.map((a, i) => (
              <div className="grid grid-cols-[22px_minmax(0,1fr)] gap-x-2 gap-y-1 border-b border-line py-2 print:break-inside-avoid" key={a.k}>
                <span className="tabular-nums">{i + 1}</span>
                <div>
                  <div className="font-bold">{a.t}</div>
                  <div className="mt-1.5 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-2 print:hidden">
                    <input
                      className={t.briefInput}
                      type="text"
                      id={`ak-${a.k}-who`}
                      value={a.who}
                      placeholder="Who approves?"
                      aria-label="Approver"
                      onChange={(e) => setAsk(a.k, 'who', e.target.value)}
                    />
                    <input
                      className={t.briefInput}
                      type="text"
                      id={`ak-${a.k}-delay`}
                      value={a.delay}
                      placeholder="What does a delay cost?"
                      aria-label="Cost of delay"
                      onChange={(e) => setAsk(a.k, 'delay', e.target.value)}
                    />
                  </div>
                  {/* Shown only in print, where the inputs are hidden. */}
                  <div className="mt-0.5 hidden text-[12px] text-slate print:block">
                    Approver: {a.who.trim() || 'not named'}. Cost of delay: {a.delay.trim() || 'not stated'}.
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className={t.smallMuted}>Finish the scoring to generate the decisions.</p>
          )}
        </section>

        <p className={t.smallMuted}>
          Case status: <b>{cc.label}</b>, {cc.met} of 8 conditions met. This brief is a structured self-assessment built from the author's inputs. Prepared with{' '}
          {PRODUCT} by {BRAND}.
        </p>
      </article>

      <aside
        className="flex flex-col gap-4 rounded-lg border border-l-[5px] border-line border-l-lime bg-white p-6 print:hidden!"
        aria-label={`Where ${BRAND} could help`}
      >
        <div className="flex flex-col gap-1.5">
          <h3 className={t.plainH3}>Where {BRAND} could help</h3>
          <p className={t.smallMuted}>Optional. The brief stands on its own, and nothing on this page is sent to us.</p>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-3">
          {steps.map((x) => (
            <Link
              key={x.to}
              className="flex flex-col items-start gap-2 rounded-md border border-line p-4 text-ink no-underline hover:border-navy [&_b]:text-[17px] [&_b]:leading-[1.25] [&_b]:text-navy"
              to={x.to}
            >
              <span className={t.tag}>{x.status}</span>
              <b>{x.title}</b>
              <span className={t.smallMuted}>{x.why}</span>
            </Link>
          ))}
        </div>
        <div>
          <Link className={t.btn.ghost} to="/contact?topic=decision-grade">
            Talk through this bet with us
          </Link>
        </div>
      </aside>
      <NavFoot i={6} />
    </>
  );
}
