/**
 * Browser storage that never throws. Storage can be blocked (private mode, enterprise policy),
 * full, or missing during pre-rendering; every caller must cope with a null read.
 */

type Kind = 'local' | 'session';

function area(kind: Kind): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function readItem(key: string, kind: Kind = 'local'): string | null {
  try {
    return area(kind)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

/** Returns false when the write was refused (quota, blocked storage). */
export function writeItem(key: string, value: string, kind: Kind = 'local'): boolean {
  try {
    const s = area(kind);
    if (!s) return false;
    s.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function readJson(key: string, kind: Kind = 'local'): unknown {
  const raw = readItem(key, kind);
  if (raw == null) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}
