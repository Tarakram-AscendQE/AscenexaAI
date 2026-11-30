import { Link } from 'react-router';
import { caseCheck, formatMoney, payText, sample, SAMPLES, valueCalc, VERD, verdict, type SampleKey } from '@/features/decision-grade/logic';

const TEXT: Record<SampleKey, string> = {
  claims: 'A drafting assistant with a named owner and a measured baseline.',
  priorauth: 'A strong prize, where a wrong output can do harm and the controls are not ready.',
  assistant: 'An assistant for everyone, owned by no one. A theme, not yet a bet.',
};

/**
 * The three worked samples. Verdicts are computed by the tool's own rules, at build time for the
 * pre-rendered page and again in the browser, so the home page can never disagree with the tool.
 */
export function SampleDockets() {
  return (
    <div className="dockets" id="dockets">
      {SAMPLES.map(([key, industry]) => {
        const b = sample(key);
        const v = verdict(b);
        const c = valueCalc(b);
        const cc = caseCheck(b);
        const deep = v.stage === 'deep';
        const label = deep ? VERD[v.code] : v.label;
        const meta = deep
          ? (c.ok ? 'Expected net after twelve months: ' + formatMoney(c.net[1], b.value.cur) + '. Payback: ' + payText(c.pay[1]) + '. ' : '') +
            'Case: ' +
            cc.label.toLowerCase() +
            ', ' +
            String(cc.met) +
            ' of 8 conditions met.'
          : 'Triage only. No boundary, no owner, nothing to score yet.';
        return (
          <Link key={key} className="docket-card" to={'/decision-grade#sample=' + key + (deep ? '&view=brief' : '')}>
            <span className="docket-meta">{industry} sample</span>
            <span className="stampwrap">
              <span className={'stamp sm v-' + v.code + (label.length > 9 ? ' long' : '')}>{label}</span>
            </span>
            <h3>{b.name}</h3>
            <p>{TEXT[key]}</p>
            <span className="docket-meta">{meta}</span>
            <span className="more">
              Open this sample<span className="vh"> brief</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
