/**
 * The studio sign-in, kept in sessionStorage: it lasts until the tab is closed and is never sent
 * anywhere except as the Authorization header to this site's own /api.
 */
import type { StudioSession } from './types';

const KEY = 'ascenexa-studio-session';

const valid = (v: unknown): v is StudioSession => {
  if (typeof v !== 'object' || v === null) return false;
  const s = v as Record<string, unknown>;
  return typeof s.id === 'number' && typeof s.username === 'string' && typeof s.displayName === 'string' && typeof s.token === 'string' && s.token !== '';
};

export function readSession(): StudioSession | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return valid(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveSession(s: StudioSession): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ id: s.id, username: s.username, displayName: s.displayName, token: s.token }));
  } catch {
    // Storage blocked: the session lasts for this page only.
  }
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
