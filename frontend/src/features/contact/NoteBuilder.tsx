import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { linkedinUrl, site } from '@/config/site';
import { copyText } from '@/lib/clipboard';
import { useHydrated } from '@/lib/useHydrated';
import { CONTEXTS, mailtoHref, noteText, topicFromQuery, TOPICS } from './note';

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
    <div className="note-builder" id="note-builder" role="group" aria-labelledby="nb-title">
      <div>
        <h2 id="nb-title">Draft your note</h2>
        <p className="muted small" style={{ marginTop: '6px' }}>
          This form sends nothing. It writes a note in your browser for you to copy and send yourself.
        </p>
      </div>
      <div className="field">
        <span id="ctx-label">You are</span>
        <div className="choice" role="group" aria-labelledby="ctx-label">
          {CONTEXTS.map(([, label], i) => (
            <button key={label} type="button" aria-pressed={pressed === i} onClick={() => pickContext(i)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <label className="field">
        You would like to talk about
        <select id="nb-topic" value={topic} onChange={(e) => edit(setTopic)(e.target.value)}>
          {TOPICS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        The workflow or idea
        <span className="hint">A sentence or two. Where it starts, where it ends, who it is for.</span>
        <textarea id="nb-idea" maxLength={600} value={idea} onChange={(e) => edit(setIdea)(e.target.value)} />
      </label>
      <label className="field">
        What would make it a success?
        <span className="hint">Optional. A number that would move is ideal.</span>
        <input id="nb-success" type="text" maxLength={200} value={success} onChange={(e) => edit(setSuccess)(e.target.value)} />
      </label>
      <label className="field">
        Your name and organisation<span className="hint">Optional.</span>
        <input id="nb-name" type="text" maxLength={120} autoComplete="name" value={name} onChange={(e) => edit(setName)(e.target.value)} />
      </label>
      <div className="field">
        <span>Your note</span>
        <pre className="note-preview" id="nb-preview">
          {note}
        </pre>
      </div>
      <div className="actions">
        <button className="button" type="button" id="nb-copy" onClick={() => void copy()}>
          Copy the note
        </button>
        <a className="button button-line" href={linkedinUrl} target="_blank" rel="noopener noreferrer">
          Open LinkedIn
        </a>
        {site.email && (
          <a className="button button-line" id="nb-mail" href={mailtoHref(site.email, note)}>
            Open in email
          </a>
        )}
      </div>
      <p className="note-status" id="nb-status" role="status">
        {status}
      </p>
    </div>
  );
}
