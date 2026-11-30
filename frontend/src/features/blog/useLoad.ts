import { useEffect, useEffectEvent, useState } from 'react';

export type Loaded<T> = { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; data: T };

/**
 * Loads data for a key (an article slug, say) and reloads when the key changes or on retry().
 * The state is derived from which key a result belongs to, so a new key shows "loading" at once.
 */
export function useLoad<T>(key: string, load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const id = `${key}\u0000${attempt}`;
  const [result, setResult] = useState<{ id: string; value: Loaded<T> } | null>(null);
  const run = useEffectEvent(load);

  useEffect(() => {
    let live = true;
    run().then(
      (data) => live && setResult({ id, value: { state: 'ready', data } }),
      (e: unknown) => live && setResult({ id, value: { state: 'error', message: e instanceof Error ? e.message : 'Something went wrong.' } }),
    );
    return () => {
      live = false;
    };
  }, [id]);

  const value: Loaded<T> = result?.id === id ? result.value : { state: 'loading' };
  return {
    value,
    retry: () => setAttempt((n) => n + 1),
    /** Replace the loaded data locally (after a delete, for example). */
    update: (fn: (data: T) => T) =>
      setResult((r) => (r?.id === id && r.value.state === 'ready' ? { id, value: { state: 'ready', data: fn(r.value.data) } } : r)),
  };
}
