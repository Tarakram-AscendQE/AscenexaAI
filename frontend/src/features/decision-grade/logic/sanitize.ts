/**
 * Import hardening: every bet that enters the tool (from storage, a backup or a colleague) is rebuilt
 * field by field, so nothing untrusted reaches the page.
 */
import { CLAIM_KEYS, PROOF, READY, RISKS, SAMPLES, TQ } from './constants';
import { cleanCur } from './format';
import { blank3, newBet } from './rules';
import type { AskKey, Bet, Oversight, Score, Scores, WrongConsequence } from './types';

type Obj = Record<string, unknown>;

const isObj = (o: unknown): o is Obj => !!o && typeof o === 'object';
const own = (o: object, k: unknown): boolean => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

const S5 = (n: unknown): Score => {
  if (n === null || n === undefined || n === '') return null;
  const v = Number(n);
  return Number.isInteger(v) && v >= 1 && v <= 5 ? v : null;
};

const NUM = (n: unknown, max?: number): number | null => {
  if (n === null || n === undefined || n === '') return null;
  const v = Number(n);
  if (!isFinite(v) || v < 0) return null;
  return max != null ? Math.min(v, max) : v;
};

const STR = (s: unknown, len?: number): string => (typeof s === 'string' ? s.slice(0, len || 240) : '');

export function cleanScores(x: unknown): Scores | null {
  if (!isObj(x)) return null;
  const o = blank3();
  for (const k of ['w', 'b', 'g'] as const) {
    const a = Array.isArray(x[k]) ? (x[k] as unknown[]) : [];
    o[k] = [0, 1, 2].map((i) => S5(a[i]));
  }
  return o;
}

const ASK_KEYS: readonly AskKey[] = ['pilot', 'fixes', 'owner', 'cost', 'redecide', 'park', 'close', 'reframe'];

export function sanitize(x: unknown): Bet | null {
  if (!isObj(x)) return null;
  const b = newBet();
  if (typeof x.id === 'string' && /^[a-z0-9]{3,24}$/i.test(x.id)) b.id = x.id;
  b.name = STR(x.name, 160);
  b.org = STR(x.org, 120);
  const sample = SAMPLES.find((s) => s[0] === x.sample);
  b.sample = sample ? sample[0] : '';
  b.type = x.type === 'product' ? 'product' : 'workflow';

  const t = isObj(x.triage) ? x.triage : {};
  for (const q of TQ) {
    const a = t[q[0]];
    if (a === 'y' || a === 'p' || a === 'n') b.triage[q[0]] = a;
  }

  const f = isObj(x.frame) ? x.frame : {};
  for (const k of ['from', 'to', 'owner', 'users', 'kpi'] as const) b.frame[k] = STR(f[k]);
  b.frame.wrong = (['caught', 'costly', 'severe'] as unknown[]).includes(f.wrong) ? (f.wrong as WrongConsequence) : '';
  b.frame.oversight = (['all', 'sample', 'none'] as unknown[]).includes(f.oversight) ? (f.oversight as Oversight) : '';

  b.scores = cleanScores(x.scores) || blank3();
  b.scores2 = x.scores2 ? cleanScores(x.scores2) : null;
  b.scorer2 = STR(x.scorer2, 120);

  const p = isObj(x.proof) ? x.proof : {};
  for (const k of CLAIM_KEYS) {
    const q = isObj(p[k]) ? p[k] : {};
    b.proof[k] = { l: own(PROOF, q.l) ? (q.l as Bet['proof'][typeof k]['l']) : 'asm', src: STR(q.src) };
  }

  const v = isObj(x.value) ? x.value : {};
  b.value.mode = v.mode === 'money' ? 'money' : 'time';
  for (const k of ['vol', 'mins', 'rate', 'per', 'build', 'run', 'ramp'] as const) b.value[k] = NUM(v[k]);
  for (const k of ['review', 'bank'] as const) b.value[k] = NUM(v[k], 100);
  for (const k of ['imp', 'adopt'] as const) {
    const arr = Array.isArray(v[k]) ? (v[k] as unknown[]) : null;
    b.value[k] = [0, 1, 2].map((i) => NUM(arr ? arr[i] : null, 100));
  }
  b.value.cur = cleanCur(v.cur) || '$';

  const r = Array.isArray(x.ready) ? (x.ready as unknown[]) : [];
  b.ready = READY.map((_, i) => {
    const q = isObj(r[i]) ? r[i] : {};
    return { s: S5(q.s), owner: STR(q.owner, 120) };
  });

  const g = isObj(x.guard) ? x.guard : {};
  const risks = Array.isArray(g.risks) ? (g.risks as unknown[]) : [];
  b.guard = {
    risks: risks.filter((k, i, a): k is string => typeof k === 'string' && own(RISKS, k) && a.indexOf(k) === i),
    target: STR(g.target),
    pause: STR(g.pause),
    owner: STR(g.owner, 120),
  };

  const a = isObj(x.asks) ? x.asks : {};
  for (const k of ASK_KEYS) {
    const ask = a[k];
    if (isObj(ask)) b.asks[k] = { who: STR(ask.who, 160), delay: STR(ask.delay) };
  }
  return b;
}

/** A logo must be real image data, small enough to keep in browser storage. */
export const okLogo = (s: unknown): s is string =>
  typeof s === 'string' && s.length < 600000 && /^data:image\/(png|jpeg|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(s);
