import { verdictText } from '@/components/ui/verdict';
import { useState } from 'react';
import { caseCheck, newBet, sample, SAMPLES, verdict } from '../../logic';
import { stampText } from '../brief';
import { Stamp } from '../controls';
import { useTool } from '../ToolContext';
import * as t from '../ui';

/** The tool's start screen: what it does, three worked samples, and the visitor's saved bets. */
export function StartView() {
  const { model, go, openSample, openBet, deleteBet, newBet: startBet, openBackup } = useTool();
  const [confirming, setConfirming] = useState<string | null>(null);
  const conditions = caseCheck(newBet()).items;

  return (
    <>
      <section className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-start gap-11 pt-4 pb-8 max-[860px]:grid-cols-[minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <span className={t.eyebrow}>A free tool from AscenexaAI</span>
          <h2 className="text-[clamp(40px,6.2vw,72px)] leading-none tracking-[-.04em]">Is your AI bet decision-grade?</h2>
          <p className={`${t.lede} text-[18px]`}>
            Seven questions give you a first read in two minutes. A full pass turns it into a verdict, a payback month and a brief your steering committee can
            act on, with every claim marked as proven or assumed.
          </p>
          <div className={t.row}>
            <button type="button" className={t.btn.primary} onClick={startBet}>
              Start a two-minute triage
            </button>
            <span className={t.smallMuted}>The full pass takes about 30 minutes more.</span>
          </div>
          <ul className={t.factsList}>
            <li>Free, with no sign-up and nothing to install.</li>
            <li>Runs in your browser. Nothing you type leaves this page.</li>
            <li>For CIOs, CTOs and the strategy leads who prepare their decisions.</li>
          </ul>
        </div>
        <div className="flex flex-col gap-3">
          <span className={t.eyebrow}>Or open a worked sample</span>
          {SAMPLES.map(([k, industry]) => {
            const b = sample(k);
            const v = verdict(b);
            const c = caseCheck(b);
            return (
              <button
                key={k}
                type="button"
                className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 rounded-lg border border-line bg-white p-4.5 text-left hover:border-navy max-[480px]:grid-cols-[minmax(0,1fr)]"
                onClick={() => openSample(k)}
              >
                <span>
                  <span className={t.tag}>{industry} sample</span>
                  <br />
                  <span className="text-[17px] font-bold text-navy">{b.name}</span>
                  <br />
                  <span className={t.smallMuted}>
                    {v.stage === 'deep' ? `Full pass. Case: ${c.label.toLowerCase()}, ${c.met} of 8 conditions met` : 'Triage only'}
                  </span>
                </span>
                <Stamp v={v} size="sm" />
              </button>
            );
          })}
          <p className={t.smallMuted}>Samples are invented. Open one and change anything to see the verdict move.</p>
        </div>
      </section>

      {model.bets.length > 0 && (
        <section className={t.sheetStack}>
          <h2 className={t.sheetH2}>Your bets</h2>
          {model.bets.map((b) => {
            const v = verdict(b);
            return (
              <div key={b.id} className={`${t.row} justify-between border-t border-line pt-3`}>
                <span>
                  {b.sample && (
                    <>
                      <span className={t.tag}>Sample</span>{' '}
                    </>
                  )}
                  <b>{b.name || 'Untitled bet'}</b>
                </span>
                <span className={t.row}>
                  <b className={verdictText(v.code)}>{stampText(v)}</b>
                  <button type="button" className={t.btn.ghostSm} onClick={() => openBet(b.id)}>
                    Open
                  </button>
                  <button
                    type="button"
                    className={t.btn.ghostSm}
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
          <div className={t.row}>
            <button type="button" className={t.btn.ghost} onClick={() => go('compare')}>
              Compare bets
            </button>
            <button type="button" className={t.btn.ghost} onClick={openBackup}>
              Back up or restore
            </button>
          </div>
        </section>
      )}

      <section className={`${t.sheetStack} mt-7`}>
        <h2 className={t.sheetH2}>What a decision-grade case needs</h2>
        <p className={t.lede}>
          Eight conditions. The tool counts them. It does not blend them into a score, because a strong prize cannot make up for a missing owner.
        </p>
        <ol className="grid grid-cols-2 gap-x-8 [counter-reset:c] *:flex *:gap-3 *:border-t *:border-line *:py-[11px] *:font-bold *:text-navy *:[counter-increment:c] *:before:min-w-3.5 *:before:text-green *:before:tabular-nums *:before:content-[counter(c)] max-[640px]:grid-cols-[minmax(0,1fr)]">
          {conditions.map((i) => (
            <li key={i.label}>{i.label}</li>
          ))}
        </ol>
        <p className={t.smallMuted}>
          The verdict bars are judgement calls by the tool's authors and have not been calibrated against outcomes. Use the verdict to structure the discussion,
          not to end it.
        </p>
      </section>
    </>
  );
}
