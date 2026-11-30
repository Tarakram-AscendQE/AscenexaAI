import symbol from '@/assets/brand/ascenexaai-symbol-light.svg';
import { STEPS } from '../../logic';
import { PRODUCT } from '../brief';
import { useTool } from '../ToolContext';
import * as t from '../ui';

/** The tool's own bar under the site header: home, the seven steps and compare. */
export function ToolBar() {
  const { model, bet, go, openBackup } = useTool();
  return (
    <>
      <button
        type="button"
        className="flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-navy"
        onClick={() => go('home')}
        aria-label="Decision Grade start"
      >
        <img className="-mr-1.5 -ml-2 block h-[37px] w-10" src={symbol} alt="" width="40" height="37" />
        <b className="text-[19px] tracking-[-.01em]">{PRODUCT}</b>
      </button>
      <nav className="ml-auto flex flex-wrap gap-[3px] max-[760px]:ml-0 print:hidden!" aria-label="Steps">
        {bet && (
          <>
            {STEPS.map(([k, label], i) => (
              <button
                key={k}
                type="button"
                className={t.stepButton(model.view === k)}
                aria-current={model.view === k ? 'step' : undefined}
                onClick={() => go(k)}
              >
                <span className="mr-[5px] text-[13px] tabular-nums">{i + 1}</span>
                {label}
              </button>
            ))}
            <span className="mx-1.5 my-1 w-px bg-line" />
          </>
        )}
        <button type="button" className={t.stepButton(model.view === 'compare')} onClick={() => go('compare')}>
          Compare
        </button>
        {model.bets.length > 0 && (
          <button type="button" className={t.stepButton(false)} onClick={openBackup}>
            Back up
          </button>
        )}
      </nav>
    </>
  );
}
