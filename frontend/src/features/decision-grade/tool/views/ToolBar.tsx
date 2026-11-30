import symbol from '@/assets/brand/ascenexaai-symbol-light.svg';
import { STEPS } from '../../logic';
import { PRODUCT } from '../brief';
import { useTool } from '../ToolContext';

/** The tool's own bar under the site header: home, the seven steps and compare. */
export function ToolBar() {
  const { model, bet, go, openBackup } = useTool();
  return (
    <>
      <button type="button" className="dg-home" onClick={() => go('home')} aria-label="Decision Grade start">
        <img src={symbol} alt="" width="40" height="37" />
        <b>{PRODUCT}</b>
      </button>
      <nav className="steps" aria-label="Steps">
        {bet && (
          <>
            {STEPS.map(([k, label], i) => (
              <button key={k} type="button" className={model.view === k ? 'on' : ''} aria-current={model.view === k ? 'step' : undefined} onClick={() => go(k)}>
                <span className="n">{i + 1}</span>
                {label}
              </button>
            ))}
            <span className="sep" />
          </>
        )}
        <button type="button" className={model.view === 'compare' ? 'on' : ''} onClick={() => go('compare')}>
          Compare
        </button>
        {model.bets.length > 0 && (
          <button type="button" onClick={openBackup}>
            Back up
          </button>
        )}
      </nav>
    </>
  );
}
