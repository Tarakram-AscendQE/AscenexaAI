import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { linkedinUrl, site } from '@/config/site';
import { copyText } from '@/lib/clipboard';
import { actions, buttons } from '@/components/ui/classes';
import { useHydrated } from '@/lib/useHydrated';
import { CONTEXTS, mailtoHref, noteText, topicFromQuery, TOPICS } from './note';

const FIELD = 'flex flex-col gap-[7px] text-[16px] font-bold text-navy';
const HINT = 'text-[14.5px] font-normal text-slate';
const INPUT = 'w-full rounded-md border-[1.5px] border-control bg-white px-3 py-[11px] font-normal text-ink';

/** Writes a note in the browser for the visitor to copy and send themselves. Sends nothing. */
export function NoteBuilder() {
  const [params] = useSearchParams();
  const [context, setContext] = useState<string | null>(null);
  const [pressed, setPressed] = useState<number | null>(null);
  const [topic, setTopic] = useState('');
  const [idea, setIdea] = useState('');
  const [success, setSuccess] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');

  // ?topic= arrives from "Discuss this solution" links. Applied only after hydration so the
  // pre-rendered page (which has no query string) still matches what the browser first renders.
  const hydrated = useHydrated();
  const wanted = hydrated ? params.get('topic') : null;
  const [appliedQuery, setAppliedQuery] = useState<string | null>(null);
  if (wanted !== appliedQuery) {
    setAppliedQuery(wanted);
    const t = topicFromQuery(wanted);
    if (t) setTopic(t);
  }

  const note = noteText({ name, context, topic, idea, success });

  // Any edit clears the "Copied" message, as the note it referred to has changed.
  const edit =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setStatus('');
    };

  const pickContext = (i: number) => {
    const on = pressed !== i;
    setPressed(on ? i : null);
    setContext(on ? CONTEXTS[i]![0] || null : null);
    setStatus('');
  };

  const copy = async () => {
    const ok = await copyText(note);
    setStatus(ok ? 'Copied. Paste it into a LinkedIn message.' : 'Copy was blocked. Select the note above and copy it by hand.');
  };

  return (
    <div className="flex flex-col gap-5 rounded-[10px] border border-line bg-white p-7.5" id="note-builder" role="group" aria-labelledby="nb-title">
      <div>
        <h2 className="text-[25px] tracking-[-.02em]" id="nb-title">
          Draft your note
        </h2>
        <p className="mt-1.5 text-[15px] text-slate">This form sends nothing. It writes a note in your browser for you to copy and send yourself.</p>
      </div>
      <div className={FIELD}>
        <span id="ctx-label">You are</span>
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby="ctx-label">
          {CONTEXTS.map(([, label], i) => (
            <button
              key={label}
              type="button"
              className="rounded-full border-[1.5px] border-control bg-white px-[15px] py-2 text-[15.5px] text-ink aria-pressed:border-navy aria-pressed:bg-navy aria-pressed:text-white forced-colors:aria-pressed:outline-2 forced-colors:aria-pressed:-outline-offset-2 forced-colors:aria-pressed:outline-[Highlight]"
              aria-pressed={pressed === i}
              onClick={() => pickContext(i)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <label className={FIELD}>
        You would like to talk about
        <select className={INPUT} id="nb-topic" value={topic} onChange={(e) => edit(setTopic)(e.target.value)}>
          {TOPICS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className={FIELD}>
        The workflow or idea
        <span className={HINT}>A sentence or two. Where it starts, where it ends, who it is for.</span>
        <textarea className={`${INPUT} min-h-[104px] resize-y`} id="nb-idea" maxLength={600} value={idea} onChange={(e) => edit(setIdea)(e.target.value)} />
      </label>
      <label className={FIELD}>
        What would make it a success?
        <span className={HINT}>Optional. A number that would move is ideal.</span>
        <input className={INPUT} id="nb-success" type="text" maxLength={200} value={success} onChange={(e) => edit(setSuccess)(e.target.value)} />
      </label>
      <label className={FIELD}>
        Your name and organisation<span className={HINT}>Optional.</span>
        <input className={INPUT} id="nb-name" type="text" maxLength={120} autoComplete="name" value={name} onChange={(e) => edit(setName)(e.target.value)} />
      </label>
      <div className={FIELD}>
        <span>Your note</span>
        <pre
          className="m-0 min-h-[120px] rounded-md bg-mist px-4.5 py-4 font-sans text-[16px] leading-[1.55] font-normal whitespace-pre-wrap text-ink"
          id="nb-preview"
        >
          {note}
        </pre>
      </div>
      <div className={actions}>
        <button className={buttons.navy} type="button" id="nb-copy" onClick={() => void copy()}>
          Copy the note
        </button>
        <a className={buttons.line} href={linkedinUrl} target="_blank" rel="noopener noreferrer">
          Open LinkedIn
        </a>
        {site.email && (
          <a className={buttons.line} id="nb-mail" href={mailtoHref(site.email, note)}>
            Open in email
          </a>
        )}
      </div>
      <p className="min-h-[1.4em] text-[15px] font-bold text-green" id="nb-status" role="status">
        {status}
      </p>
    </div>
  );
}
