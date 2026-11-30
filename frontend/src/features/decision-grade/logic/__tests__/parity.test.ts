/**
 * Parity with the original Decision Grade rules (fixtures/legacy-dg-logic.cjs, the file shipped on the
 * static site, 26 November 2026). The TypeScript port must return identical results on the samples and
 * on thousands of randomly generated bets. If a rule is changed on purpose, update the fixture alongside.
 */
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import * as DG from '../index';
import type { Bet } from '../types';

const require = createRequire(import.meta.url);
const legacy = require('./fixtures/legacy-dg-logic.cjs') as Record<string, (...a: unknown[]) => unknown>;

/** Deterministic PRNG (mulberry32) so a failure can be reproduced. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

function makeBet(r: () => number): Bet {
  const pick = <T>(a: readonly T[]): T => a[Math.floor(r() * a.length)]!;
  const maybe = <T>(v: T, p = 0.15): T | null => (r() < p ? null : v);
  const score = () => maybe(1 + Math.floor(r() * 5), 0.08);
  const texts = [
    '',
    'TBD',
    'n/a',
    'Ops',
    'Head of Claims Operations',
    'A customer email arrives in the inbox',
    'The agent sends the reply.',
    'productivity',
    'Average handling time per email',
    '42 Tier-1 agents',
  ];
  const pct = () => maybe(Math.round(r() * 100), 0.1);
  const b = DG.newBet();
  b.id = 'b' + Math.floor(r() * 1e9).toString(36);
  b.name = pick(['', 'Enterprise-wide assistant', 'Claims email drafts', 'Assistant for all teams', 'Returns triage']);
  b.org = pick(['', 'Example Org']);
  b.type = pick(['workflow', 'product'] as const);
  for (const q of DG.TQ) if (r() > 0.1) b.triage[q[0]] = pick(['y', 'y', 'p', 'n'] as const);
  b.frame = {
    from: pick(texts),
    to: pick(texts),
    owner: pick(texts),
    users: pick(texts),
    kpi: pick(texts),
    wrong: pick(['', 'caught', 'costly', 'severe'] as const),
    oversight: pick(['', 'all', 'sample', 'none'] as const),
  };
  // Bias towards fully scored bets so the deep rules are exercised.
  const high = () => (r() < 0.6 ? 3 + Math.floor(r() * 3) : score());
  b.scores = { w: [high(), high(), high()], b: [high(), high(), high()], g: [high(), high(), high()] };
  b.scores2 = r() < 0.5 ? { w: [high(), high(), high()], b: [high(), high(), high()], g: [high(), high(), high()] } : null;
  for (const k of DG.CLAIM_KEYS)
    b.proof[k] = { l: pick(['doc', 'cor', 'asm'] as const), src: pick(['', 'TBD', 'Ops dashboard', 'Finance and Operations review']) };
  b.value = {
    mode: pick(['time', 'money'] as const),
    vol: maybe(Math.round(r() * 50000)),
    mins: maybe(Math.round(r() * 60)),
    rate: maybe(Math.round(r() * 120)),
    per: maybe(Math.round(r() * 5000)),
    imp: [pct(), pct(), pct()],
    adopt: [pct(), pct(), pct()],
    review: pct(),
    bank: pct(),
    build: maybe(pick([0, 5000, 60000, 250000, 2e6])),
    run: maybe(pick([0, 500, 4000, 20000])),
    ramp: maybe(pick([0, 1, 3, 6, 12])),
    cur: pick(['$', '₹', 'Rs', '€', 'INR', '£']),
  };
  b.ready = b.ready.map(() => ({ s: score(), owner: pick(['', 'TBD', 'QA lead', 'Head of Platform']) }));
  b.guard = {
    risks: DG.RISK_NAMES.filter(() => r() < 0.3),
    target: pick(texts),
    pause: pick(texts),
    owner: pick(texts),
  };
  for (const k of ['pilot', 'fixes', 'owner', 'cost', 'redecide', 'park', 'close', 'reframe'] as const)
    if (r() < 0.4) b.asks[k] = { who: pick(['', 'COO', 'Chief Operating Officer']), delay: pick(['', 'A quarter of delay costs a lot']) };
  // Half the bets are well framed and sourced, so the deeper rules (Now, fragility, payback) are reached.
  if (r() < 0.5) {
    b.triage = { bounded: 'y', owner: 'y', metric: pick(['y', 'p'] as const), inputs: 'y', caught: pick(['y', 'p'] as const), quarter: 'y', payback: 'y' };
    b.frame.from = 'A customer email arrives in the inbox';
    b.frame.to = 'The agent reviews and sends the reply';
    b.frame.owner = 'Head of Claims Operations';
    for (const k of DG.CLAIM_KEYS) if (r() < 0.8) b.proof[k] = { l: pick(['doc', 'cor'] as const), src: 'Finance and Operations review' };
    if (r() < 0.7) b.ready = b.ready.map(() => ({ s: 3 + Math.floor(r() * 3), owner: 'QA lead' }));
    if (r() < 0.6) b.value = { ...b.value, mode: 'time', vol: 18000, mins: 7, rate: 38, imp: [20, 35, 45], adopt: [50, 70, 85] };
  }
  return b;
}

const FUNCS = [
  'triage',
  'frameChecks',
  'merged',
  'lens',
  'hasSecond',
  'disagreements',
  'confidence',
  'readiness',
  'valueCalc',
  'core',
  'verdict',
  'buildAsks',
  'mustProve',
  'caseCheck',
] as const;

function compare(b: Bet) {
  for (const fn of FUNCS) {
    const ours = plain((DG[fn] as (x: Bet) => unknown)(structuredClone(b)));
    const theirs = plain(legacy[fn]!(structuredClone(b)));
    expect({ fn, result: ours }).toEqual({ fn, result: theirs });
  }
}

describe('Decision Grade parity with the original rules', () => {
  it.each(DG.SAMPLES.map((s) => s[0]))('matches on the %s sample', (k) => {
    const ours = DG.sample(k);
    const theirs = legacy.sample!(k) as Bet;
    expect({ ...plain(ours), id: '' }).toEqual({ ...plain(theirs), id: '' });
    compare(ours);
  });

  it('matches on 4,000 random bets', () => {
    const r = rng(20261126);
    const codes: Record<string, number> = {};
    for (let n = 0; n < 4000; n++) {
      const b = makeBet(r);
      compare(b);
      const v = DG.verdict(structuredClone(b));
      codes[v.stage + ':' + v.code] = (codes[v.stage + ':' + v.code] || 0) + 1;
    }
    // Guard against a generator that never reaches the interesting rules.
    for (const k of ['deep:now', 'deep:next', 'deep:park', 'deep:reject', 'deep:reframe', 'triage:none']) expect(codes[k] ?? 0).toBeGreaterThan(0);
    // 4,000 bets through both rule sets: a few seconds locally, slower on CI runners with coverage on.
  }, 60_000);

  it('formats money identically', () => {
    const r = rng(7);
    for (let n = 0; n < 2000; n++) {
      const amount = (r() - 0.3) * 10 ** Math.floor(r() * 9);
      const cur = ['$', '₹', 'Rs.', 'inr', '€', '<b>', ''][Math.floor(r() * 7)]!;
      expect(DG.formatMoney(amount, cur)).toBe(legacy.money!(amount, cur));
    }
  });

  it('sanitises hostile and malformed input identically', () => {
    const r = rng(99);
    const junk = [null, 1, 'x', [], {}, { id: '<script>' }, { scores: { w: ['9', 2, 'a'] } }, { value: { cur: '<img src=x>', imp: [200, -5, '50'] } }];
    for (const j of junk) expect(plain(DG.sanitize(j))?.name).toEqual(plain(legacy.sanitize!(j) as Bet | null)?.name);
    for (let n = 0; n < 500; n++) {
      const b = makeBet(r) as unknown as Record<string, unknown>;
      // Corrupt a few fields the way an edited backup might.
      if (r() < 0.3) b.type = 'evil';
      if (r() < 0.3) (b.value as Record<string, unknown>).cur = '"><svg onload=alert(1)>';
      if (r() < 0.3) (b.guard as Record<string, unknown>).risks = ['Wrong or made-up answers', 'not a risk', 'Wrong or made-up answers'];
      if (r() < 0.3) b.ready = [{ s: 7, owner: 3 }];
      expect(plain(DG.sanitize(b))).toEqual(plain(legacy.sanitize!(b)));
    }
  });

  it('encodes triage links identically', () => {
    for (const c of ['yyyyyyy', 'ypnypny', 'yyy', 'yyyyyyyy', 'abcdefg', 42]) {
      expect(DG.triageFromCode(c)).toEqual(legacy.triageFromCode!(c));
      expect(DG.triageCode(DG.triageFromCode(c))).toBe(legacy.triageCode!(legacy.triageFromCode!(c)));
    }
  });
});
