import { useState, type SubmitEvent } from 'react';
import { buttons } from '@/components/ui/classes';
import { authApi } from '../api';
import type { StudioSession } from '../types';
import { errorNotice, field, input, notice } from '../ui';
import { studioBody } from './bar';
import { StudioBar } from './StudioBar';

export function StudioLogin({ message, onSignedIn }: { message: string; onSignedIn: (s: StudioSession) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Enter both your username and password.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      onSignedIn(await authApi.login(username, password));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
      setBusy(false);
    }
  };

  return (
    <>
      <StudioBar />
      <div className={studioBody}>
        <div className="mx-auto w-full max-w-[460px] pt-6">
          <h1 className="text-[clamp(32px,4vw,44px)] leading-[1.05] tracking-[-.03em]">Sign in to the studio</h1>
          <p className="mt-3 text-[17px] text-slate">Write, edit and publish articles on the AscenexaAI blog.</p>
          {message && (
            <p className={`${notice} mt-6`} role="status">
              {message}
            </p>
          )}
          <form className="mt-7 flex flex-col gap-5 rounded-[10px] border border-line bg-white p-7 max-[520px]:p-5" onSubmit={(e) => void submit(e)} noValidate>
            {error && (
              <p className={errorNotice} role="alert">
                {error}
              </p>
            )}
            <label className={field}>
              Username
              <input
                className={input}
                type="text"
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={busy}
                required
              />
            </label>
            <div className={field}>
              <label htmlFor="studio-password">Password</label>
              <div className="flex gap-2">
                <input
                  className={input}
                  id="studio-password"
                  type={show ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={busy}
                  required
                />
                <button
                  type="button"
                  className="flex-none cursor-pointer rounded-md border-[1.5px] border-control bg-white px-3 text-[15px] font-bold text-navy hover:border-navy"
                  aria-pressed={show}
                  aria-controls="studio-password"
                  onClick={() => setShow((s) => !s)}
                >
                  {show ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            <button type="submit" className={buttons.navy} disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
          <p className="mt-5 text-[15px] text-slate">Studio accounts are created by the site administrator. There is no public sign-up.</p>
        </div>
      </div>
    </>
  );
}
