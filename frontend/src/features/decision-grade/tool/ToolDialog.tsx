import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { copyText } from '@/lib/clipboard';
import type { Notice, ToolModel } from './model';
import * as t from './ui';

export type DialogState = { kind: 'notice'; notice: Notice } | { kind: 'backup' } | null;

interface ToolDialogProps {
  state: DialogState;
  model: ToolModel;
  onClose: () => void;
  /** Returns false when the text is not a Decision Grade backup. */
  onRestore: (data: unknown) => boolean;
}

/** A modal <dialog> for short messages and for backing up or restoring bets. */
export function ToolDialog({ state, model, onClose, onRestore }: ToolDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (state && !d.open) d.showModal();
    if (!state && d.open) d.close();
  }, [state]);

  return (
    <dialog
      ref={ref}
      className="m-auto w-[calc(100%-32px)] max-w-[560px] rounded-lg border border-line bg-white p-6 text-ink backdrop:bg-[rgba(8,16,26,.6)]"
      aria-label="Decision Grade message"
      onClose={onClose}
    >
      {state?.kind === 'notice' && (
        <div className={t.stack}>
          <h3 className={t.plainH3}>{state.notice.title}</h3>
          <p>{state.notice.body}</p>
          <div>
            <button type="button" className={t.btn.primary} onClick={onClose}>
              OK
            </button>
          </div>
        </div>
      )}
      {state?.kind === 'backup' && <Backup model={model} onClose={onClose} onRestore={onRestore} />}
    </dialog>
  );
}

function Backup({ model, onClose, onRestore }: Omit<ToolDialogProps, 'state'>) {
  // Captured when the dialog opens; the visitor may edit or replace it before restoring.
  const [text, setText] = useState(() => JSON.stringify({ bets: model.bets, cur: model.cur }));
  const [msg, setMsg] = useState('');

  const download = () => {
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      a.download = 'decision-grade-bets.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch {
      setMsg('The download was blocked. Copy the text instead.');
    }
  };

  const chooseFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setText(typeof r.result === 'string' ? r.result : '');
    r.readAsText(f);
  };

  const restore = () => {
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
    if (!onRestore(data)) setMsg('That text is not a Decision Grade backup. Paste the full text you saved earlier.');
  };

  return (
    <div className={t.stack}>
      <h3 className={t.plainH3}>Back up or restore your bets</h3>
      <p className={t.smallMuted}>
        Your bets live only in this browser. Clearing its data deletes them, so keep a backup. To restore, paste a backup or choose a file, then press Restore.
        Restoring replaces what is here.
      </p>
      <textarea
        id="ioText"
        className={`${t.input} min-h-[140px] resize-y font-sans text-[12px]`}
        aria-label="Backup text"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className={t.row}>
        <button
          type="button"
          className={t.btn.primarySm}
          onClick={() => void copyText(text).then((ok) => setMsg(ok ? 'Copied.' : 'Copy was blocked. Select the text and copy it by hand.'))}
        >
          Copy
        </button>
        <button type="button" className={t.btn.ghostSm} onClick={download}>
          Download file
        </button>
        <label className={`${t.btn.ghostSm} ${t.labelBtnFocus}`} htmlFor="ioFile">
          Choose file
          <input id="ioFile" type="file" accept=".json,application/json" className="sr-only" onChange={chooseFile} />
        </label>
        <button type="button" className={t.btn.ghostSm} onClick={restore}>
          Restore
        </button>
        <button type="button" className={t.btn.ghostSm} onClick={onClose}>
          Close
        </button>
      </div>
      <span id="ioMsg" className={t.smallMuted} role="status">
        {msg}
      </span>
    </div>
  );
}
