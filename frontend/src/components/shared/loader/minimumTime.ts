import { useEffect, useState } from 'react';

/**
 * How long a loader stays up at least: one full draw of the mark (it is whole at 58% of the 2.6s
 * loop, 1.51s) and a beat of the hold, so a fast load still shows the mark land instead of flashing
 * a fragment of it. No wait in unit tests.
 */
export const LOADER_MIN_MS = import.meta.env.MODE === 'test' ? 0 : 1600;

/** Settles like `work`, but not before `min` ms have passed since `since` (a performance.now() time). */
export function withMinimumTime<T>(work: Promise<T>, since = performance.now(), min = LOADER_MIN_MS): Promise<T> {
  const left = since + min - performance.now();
  if (left <= 0) return work;
  const wait = new Promise<void>((resolve) => setTimeout(resolve, left));
  return Promise.allSettled([work, wait]).then(() => work);
}

/**
 * False until `min` ms after `since` (a performance.now() time; 0 is when the page started loading,
 * which is when a pre-rendered loader first showed), then true. False while pre-rendering, so the
 * server and the first browser render agree.
 */
export function useMinimumTime(since: number, min = LOADER_MIN_MS): boolean {
  const [done, setDone] = useState(min <= 0);
  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => setDone(true), Math.max(0, since + min - performance.now()));
    return () => clearTimeout(timer);
  }, [done, since, min]);
  return done;
}
