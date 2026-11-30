import { Link } from 'react-router';
import { more } from '@/components/ui/classes';
import { Stamp } from '@/components/ui/Stamp';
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
    <div className="grid grid-cols-3 gap-5 max-[940px]:grid-cols-[minmax(0,1fr)]" id="dockets">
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
          <Link
            key={key}
            className="flex min-h-[300px] flex-col gap-3.5 rounded-lg border border-line bg-white p-[26px] text-ink no-underline hover:border-navy"
            to={'/decision-grade#sample=' + key + (deep ? '&view=brief' : '')}
          >
            <span className="text-[14.5px] text-slate">{industry} sample</span>
            <span className="min-h-[74px] pt-3 pb-2.5 pl-1.5">
              <Stamp code={v.code} label={label} size="sm" />
            </span>
            <h3 className="text-[21px] leading-[1.25] tracking-[-.015em]">{b.name}</h3>
            <p className="text-[16px] text-slate">{TEXT[key]}</p>
            <span className="text-[14.5px] text-slate">{meta}</span>
            <span className={`${more} mt-auto`}>
              Open this sample<span className="sr-only"> brief</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
