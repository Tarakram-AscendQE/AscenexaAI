/**
 * Decision Grade tool state: the visitor's bets, which one is open, and which screen is showing.
 * Pure functions only; the React component owns the state and the side effects.
 * Bets live in this browser's localStorage. Nothing is sent anywhere.
 */
import {
  MAX_OWN_BETS,
  MAX_STORED_BETS,
  newBet,
  okLogo,
  sample,
  SAMPLES,
  sanitize,
  STEPS,
  triageFromCode,
  type Bet,
  type SampleKey,
  type StepKey,
} from '../logic';
import { readJson, writeItem } from '@/lib/storage';

/** Same key as the v1 static site, so visitors keep their bets after the upgrade. */
export const STORAGE_KEY = 'decision-grade-v2';

export type View = 'home' | 'compare' | StepKey;

export interface ToolModel {
  bets: Bet[];
  cur: string | null;
  logo: string;
  view: View;
  /** Which scorer is entering scores on the Score step. */
  scorer: 1 | 2;
}

export interface Notice {
  title: string;
  body: string;
}

export const emptyModel = (): ToolModel => ({ bets: [], cur: null, logo: '', view: 'home', scorer: 1 });

export const isStep = (v: unknown): v is StepKey => STEPS.some((s) => s[0] === v);
export const currentBet = (m: ToolModel): Bet | null => m.bets.find((b) => b.id === m.cur) ?? null;
/** The visitor's own bets (samples excluded). */
export const ownBetCount = (m: ToolModel): number => m.bets.filter((b) => !b.sample).length;

export const LIMIT_NOTICE: Notice = { title: 'Five bets is the limit', body: 'Delete one of your bets before adding another.' };

/**
 * Merge stored or restored data into the model. Every bet is rebuilt by sanitize(); duplicates and
 * anything beyond the storage limit are dropped. A logo is replaced only by valid image data.
 */
export function loadInto(m: ToolModel, data: unknown): ToolModel {
  if (!data || typeof data !== 'object') return m;
  const d = data as { bets?: unknown; cur?: unknown; logo?: unknown };
  if (!Array.isArray(d.bets)) return m;
  const seen = new Set<string>();
  const bets = d.bets
    .slice(0, MAX_STORED_BETS)
    .map(sanitize)
    .filter((b): b is Bet => !!b && !seen.has(b.id) && !!seen.add(b.id));
  return {
    ...m,
    bets,
    cur: bets.some((b) => b.id === d.cur) ? (d.cur as string) : null,
    logo: okLogo(d.logo) ? d.logo : m.logo,
  };
}

export function loadStored(m: ToolModel): ToolModel {
  return loadInto(m, readJson(STORAGE_KEY));
}

/** Save to this browser. If the logo makes it too large for storage, save without the logo. */
export function saveStored(m: ToolModel): void {
  const data = { bets: m.bets, cur: m.cur, logo: m.logo };
  if (!writeItem(STORAGE_KEY, JSON.stringify(data))) writeItem(STORAGE_KEY, JSON.stringify({ ...data, logo: '' }));
}

/** Replace the open bet with an updated copy. */
export function withBet(m: ToolModel, fn: (b: Bet) => void): ToolModel {
  const b = currentBet(m);
  if (!b) return m;
  const next = structuredClone(b);
  fn(next);
  return { ...m, bets: m.bets.map((x) => (x.id === next.id ? next : x)) };
}

/** Open a sample, adding it to the list the first time. */
export function openSample(m: ToolModel, k: SampleKey, view: View = 'triage'): ToolModel {
  let x = m.bets.find((b) => b.sample === k);
  const bets = x ? m.bets : [...m.bets, (x = sample(k))];
  return { ...m, bets, cur: x.id, view, scorer: 1 };
}

export function addBet(m: ToolModel, seed?: Partial<Bet>): { model: ToolModel; notice?: Notice } {
  if (ownBetCount(m) >= MAX_OWN_BETS) return { model: m, notice: LIMIT_NOTICE };
  const b = { ...newBet(), ...seed };
  return { model: { ...m, bets: [...m.bets, b], cur: b.id, view: 'triage', scorer: 1 } };
}

export function deleteBet(m: ToolModel, id: string): ToolModel {
  return { ...m, bets: m.bets.filter((b) => b.id !== id), cur: m.cur === id ? null : m.cur };
}

/** Move to a screen. A step needs an open bet; without one the tool falls back to its start screen. */
export function goTo(m: ToolModel, view: View): ToolModel {
  const v = isStep(view) && !currentBet(m) ? 'home' : view;
  return { ...m, view: v, scorer: v === 'score' ? m.scorer : 1 };
}

/**
 * Apply the address's #fragment. Links can carry a triage (#triage=yypyyyp), open a sample
 * (#sample=claims&view=brief) or name a screen (#brief). Returns null when there is nothing to change.
 */
export function routeHash(m: ToolModel, hash: string, first: boolean): { model: ToolModel; notice?: Notice } | null {
  const h = hash.replace(/^#/, '');
  const q = new URLSearchParams(h.indexOf('=') > 0 ? h : '');
  const tc = triageFromCode(q.get('triage'));
  const sm = q.get('sample');
  const vw = q.get('view');
  if (tc) {
    if (ownBetCount(m) >= MAX_OWN_BETS)
      return { model: m, notice: { title: LIMIT_NOTICE.title, body: 'Delete one of your bets to bring in the triage you just answered.' } };
    return addBet(m, { triage: tc });
  }
  const s = SAMPLES.find((x) => x[0] === sm);
  if (s) return { model: openSample(m, s[0], isStep(vw) ? vw : 'triage') };
  if (h === 'home' || h === 'compare' || (currentBet(m) && isStep(h))) {
    if (h === m.view && !first) return null;
    return { model: goTo(m, h) };
  }
  // A link to the tool with no screen named (for example the main navigation) shows the start screen.
  if (h === '' && !first) return { model: goTo(m, 'home') };
  return first ? { model: goTo(m, m.view) } : null;
}
