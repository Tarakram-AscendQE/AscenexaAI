import { formatMoney, payText, valueCalc, type Bet, type ValueInputs } from '../../logic';
import { Chips, GroupLabel, NavFoot, NumberField, ProofBox, StepHead, TextField } from '../controls';
import { useBet, useTool } from '../ToolContext';
import { cx } from '@/lib/cx';
import * as t from '../ui';

type NumKey = 'vol' | 'mins' | 'rate' | 'per' | 'review' | 'bank' | 'build' | 'run' | 'ramp';
const CASES = ['Low', 'Expected', 'High'] as const;

/** The value range on screen and on the brief. */
export function ValueRange({ b, compact }: { b: Bet; compact?: boolean }) {
  const c = valueCalc(b);
  return (
    <div className="grid grid-cols-3 gap-2.5 max-[520px]:grid-cols-[minmax(0,1fr)]">
      {CASES.map((n, i) => (
        <div key={n} className={cx('rounded-[5px] border p-3', i === 1 ? 'border-navy bg-lime-wash print:[print-color-adjust:exact]' : 'border-line')}>
          <span className={t.smallMuted}>{n}</span>
          <span className={cx('block font-bold text-navy tabular-nums', compact ? 'text-[18px]' : 'text-[25px]')}>{formatMoney(c.net[i], b.value.cur)}</span>
          <span className={t.smallMuted}>{compact ? payText(c.pay[i]) : 'Payback: ' + payText(c.pay[i])}</span>
        </div>
      ))}
    </div>
  );
}

export function ValueView() {
  const b = useBet();
  const { update } = useTool();
  const v = b.value;
  const time = v.mode === 'time';
  const c = valueCalc(b);

  const num = (k: NumKey, max?: number) => ({
    value: v[k],
    max,
    onChange: (n: number | null) => update((x) => void (x.value[k] = n)),
  });

  const tri = (label: string, k: 'imp' | 'adopt', hint: string) => (
    <div className="flex flex-col gap-[5px]">
      <GroupLabel>
        {label}
        <span className={`${t.muted} font-normal`}> {hint}</span>
      </GroupLabel>
      <div className={t.tri}>
        {CASES.map((n, i) => (
          <NumberField
            key={n}
            id={`t-value.${k}${i}`}
            label={`${n} %`}
            inputLabel={<span className={t.hint}>{n} %</span>}
            max={100}
            value={v[k][i] ?? null}
            onChange={(x) => update((bb) => void (bb.value[k][i] = x))}
          />
        ))}
      </div>
    </div>
  );

  return (
    <>
      <section className={t.sheetStack}>
        <StepHead
          n={4}
          title="Size the value"
          mins="8 minutes"
          lede="A range, net of what it costs to build and run, with a payback month. A single number is a promise you cannot keep."
        />
        <div className="flex flex-col gap-1.5">
          <GroupLabel>Where does the value come from?</GroupLabel>
          <Chips<ValueInputs['mode']>
            id="value.mode"
            value={v.mode}
            options={[
              ['time', 'Time saved'],
              ['money', 'Money per case: revenue, losses avoided, penalties'],
            ]}
            onChange={(mode) => update((x) => void (x.value.mode = mode))}
          />
        </div>
        <div className={t.grid2}>
          <NumberField id="v-vol" label="Cases per month" hint="Emails, requests, orders, claims" {...num('vol')} />
          {time ? (
            <>
              <NumberField id="v-mins" label="Minutes per case today" hint="Only the part AI would help with" {...num('mins')} />
              <NumberField id="v-rate" label="Cost of an hour of that work" hint="Salary plus overheads" {...num('rate')} />
            </>
          ) : (
            <NumberField id="v-per" label="Money at stake per case" hint="Revenue per order, loss per fraud case, penalty per late request" {...num('per')} />
          )}
          <TextField
            id="v-cur"
            label="Currency symbol"
            hint="Use ₹ for lakh and crore"
            currency
            value={v.cur}
            onChange={(cur) => update((x) => void (x.value.cur = cur))}
          />
        </div>
        {tri(time ? 'Time saved per case' : 'Share of that money the AI captures', 'imp', 'when it is used')}
        {tri('Adoption', 'adopt', 'share of cases where it is used, once ramped')}
        <div className={t.grid2}>
          {time && (
            <>
              <NumberField id="v-review" label="Saved time lost to review, %" hint="Human checking is not free" {...num('review', 100)} />
              <NumberField
                id="v-bank"
                label="Freed time you can bank, %"
                hint="Redeployed work or avoided hiring. The rest is not cash."
                {...num('bank', 100)}
              />
            </>
          )}
          <NumberField id="v-build" label="One-time build cost" hint="Build, integrate, test, train" {...num('build')} />
          <NumberField id="v-run" label="Running cost per month" hint="Licences, usage, support" {...num('run')} />
          <NumberField id="v-ramp" label="Months to reach that adoption" {...num('ramp')} />
        </div>
        <ProofBox k="val" />
      </section>
      <section className={t.sheetStack}>
        <h3 className={t.sheetH3}>What your numbers say</h3>
        <div className={t.stack}>
          {c.ok ? (
            <>
              <ValueRange b={b} />
              <p className={t.smallMuted}>
                Net position after the first twelve months, including the build cost. Once ramped, the expected case nets {formatMoney(c.steady, v.cur)} a
                month. Value confidence: <b>{c.conf}</b>.
              </p>
              {c.flags.map((f) => (
                <div key={f.k} className={t.flag(!!f.bad)}>
                  {f.t}
                </div>
              ))}
            </>
          ) : (
            <p className={t.muted}>Fill in the volume, the value per case and both ranges to see the result.</p>
          )}
        </div>
      </section>
      <NavFoot i={3} />
    </>
  );
}
