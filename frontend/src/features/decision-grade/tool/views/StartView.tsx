import { useState } from 'react';
import { caseCheck, newBet, sample, SAMPLES, verdict } from '../../logic';
import { stampText } from '../brief';
import { Stamp } from '../controls';
import { useTool } from '../ToolContext';

/** The tool's start screen: what it does, three worked samples, and the visitor's saved bets. */
export function StartView() {
  const { model, go, openSample, openBet, deleteBet, newBet: startBet, openBackup } = useTool();
  const [confirming, setConfirming] = useState<string | null>(null);
  const conditions = caseCheck(newBet()).items;

  return (
    <>
      <section className="hero">
        <div className="stack" style={{ gap: '20px' }}>
          <span className="eyebrow">A free tool from AscenexaAI</span>
          <h2 className="hero-title">Is your AI bet decision-grade?</h2>
          <p className="lede" style={{ fontSize: '18px' }}>
            Seven questions give you a first read in two minutes. A full pass turns it into a verdict, a payback month and a brief your steering committee can
            act on, with every claim marked as proven or assumed.
          </p>
          <div className="row">
            <button type="button" className="btn" onClick={startBet}>
              Start a two-minute triage
            </button>
            <span className="muted small">The full pass takes about 30 minutes more.</span>
          </div>
          <ul className="plain facts">
            <li>Free, with no sign-up and nothing to install.</li>
            <li>Runs in your browser. Nothing you type leaves this page.</li>
            <li>For CIOs, CTOs and the strategy leads who prepare their decisions.</li>
          </ul>
        </div>
        <div className="dockets">
          <span className="eyebrow">Or open a worked sample</span>
          {SAMPLES.map(([k, industry]) => {
            const b = sample(k);
            const v = verdict(b);
            const c = caseCheck(b);
            return (
              <button key={k} type="button" className="docket" onClick={() => openSample(k)}>
                <span>
                  <span className="tag">{industry} sample</span>
                  <br />
                  <span className="nm">{b.name}</span>
                  <br />
                  <span className="small muted">
                    {v.stage === 'deep' ? `Full pass. Case: ${c.label.toLowerCase()}, ${c.met} of 8 conditions met` : 'Triage only'}
                  </span>
                </span>
                <Stamp v={v} size="sm" />
              </button>
            );
          })}
          <p className="small muted">Samples are invented. Open one and change anything to see the verdict move.</p>
        </div>
      </section>

      {model.bets.length > 0 && (
        <section className="sheet stack">
          <h2>Your bets</h2>
          {model.bets.map((b) => {
            const v = verdict(b);
            return (
              <div key={b.id} className="row" style={{ justifyContent: 'space-between', borderTop: '1px solid var(--rule)', paddingTop: '12px' }}>
                <span>
                  {b.sample && (
                    <>
                      <span className="tag">Sample</span>{' '}
                    </>
                  )}
                  <b>{b.name || 'Untitled bet'}</b>
                </span>
                <span className="row">
                  <b className={'v-' + v.code}>{stampText(v)}</b>
                  <button type="button" className="btn ghost sm" onClick={() => openBet(b.id)}>
                    Open
                  </button>
                  <button
                    type="button"
                    className="btn ghost sm"
                    onClick={() => {
                      if (confirming === b.id) {
                        setConfirming(null);
                        deleteBet(b.id);
                      } else setConfirming(b.id);
                    }}
                  >
                    {confirming === b.id ? 'Confirm delete' : 'Delete'}
                  </button>
                </span>
              </div>
            );
          })}
          <div className="row">
            <button type="button" className="btn ghost" onClick={() => go('compare')}>
              Compare bets
            </button>
            <button type="button" className="btn ghost" onClick={openBackup}>
              Back up or restore
            </button>
          </div>
        </section>
      )}

      <section className="sheet stack method">
        <h2>What a decision-grade case needs</h2>
        <p className="lede">
          Eight conditions. The tool counts them. It does not blend them into a score, because a strong prize cannot make up for a missing owner.
        </p>
        <ol className="conds">
          {conditions.map((i) => (
            <li key={i.label}>{i.label}</li>
          ))}
        </ol>
        <p className="small muted">
          The verdict bars are judgement calls by the tool’s authors and have not been calibrated against outcomes. Use the verdict to structure the discussion,
          not to end it.
        </p>
      </section>
    </>
  );
}
