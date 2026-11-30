/**
 * Decision Grade decision rules and calculations.
 * Pure functions with no browser access. The tool and the home page both use these, so they always agree.
 * Ported one-for-one from the original dg-logic.js; parity is enforced by __tests__/parity.test.ts.
 */
import { CLAIM_KEYS, CLAIMS, CRIT, LENS, LENS_KEYS, READY, TQ, who } from './constants';
import { formatMoney } from './format';
import { avg, has, isNum, lc, okText } from './text';
import type {
  Ask,
  AskKey,
  Bet,
  CaseCheck,
  CaseItem,
  Confidence,
  Disagreement,
  FrameCheck,
  LensKey,
  LensScores,
  Proof,
  ProofLevel,
  ReadinessSummary,
  Score,
  Scores,
  TriageAnswers,
  TriageRead,
  ValueFlag,
  ValueResult,
  Verdict,
} from './types';

export const blank3 = (): Scores => ({ w: [null, null, null], b: [null, null, null], g: [null, null, null] });

export function newBet(): Bet {
  return {
    id: 'b' + Date.now().toString(36) + Math.floor(Math.random() * 1e4),
    name: '',
    org: '',
    sample: '',
    type: 'workflow',
    triage: {},
    frame: { from: '', to: '', owner: '', users: '', kpi: '', wrong: '', oversight: '' },
    scores: blank3(),
    scores2: null,
    scorer2: '',
    proof: {
      w: { l: 'asm', src: '' },
      b: { l: 'asm', src: '' },
      g: { l: 'asm', src: '' },
      val: { l: 'asm', src: '' },
      ready: { l: 'asm', src: '' },
    },
    value: {
      mode: 'time',
      vol: null,
      mins: null,
      rate: null,
      per: null,
      imp: [null, null, null],
      adopt: [null, null, null],
      review: null,
      bank: null,
      build: null,
      run: null,
      ramp: null,
      cur: '$',
    },
    ready: READY.map(() => ({ s: null, owner: '' })),
    guard: { risks: [], target: '', pause: '', owner: '' },
    asks: {},
  };
}

/** Proof only counts when a source is named. */
export function eff(p: Proof | undefined): ProofLevel {
  return p && p.l !== 'asm' && okText(p.src, 2) ? p.l : 'asm';
}

export function triage(b: { triage?: TriageAnswers }): TriageRead | null {
  const t = b.triage || {};
  if (!TQ.every((q) => t[q[0]])) return null;
  const no = (k: keyof TriageAnswers) => t[k] === 'n';
  const pts = TQ.reduce((s, q) => s + (t[q[0]] === 'y' ? 2 : t[q[0]] === 'p' ? 1 : 0), 0);
  const gaps = TQ.filter((q) => t[q[0]] !== 'y').map((q) => q[2]);
  let code: TriageRead['code'];
  let label: string;
  if (no('bounded') || no('owner')) {
    code = 'reframe';
    label = 'Not a bet yet';
  } else if (no('caught')) {
    code = 'next';
    label = 'Safety first';
  } else if (no('payback') || no('metric')) {
    code = 'park';
    label = 'Prize unproven';
  } else if (pts >= 12 && !TQ.some((q) => no(q[0]))) {
    code = 'now';
    label = 'Strong candidate';
  } else {
    code = 'next';
    label = 'Promising, with gaps';
  }
  return { code, label, gaps, pts };
}

export function frameChecks(b: Bet): FrameCheck[] {
  const f = b.frame;
  return [
    {
      k: 'bounds',
      crit: 1,
      ok: okText(f.from, 3) && okText(f.to, 3),
      label: 'A clear start and end',
      fix: 'Describe where it starts and where it ends, in a few words each.',
    },
    { k: 'owner', crit: 1, ok: okText(f.owner, 1), label: 'A named owner', fix: 'Name the person or role accountable. "TBD" is not an owner.' },
    { k: 'users', ok: okText(f.users, 1), label: 'Known first users', fix: 'Say who uses it first, and how many.' },
    {
      k: 'kpi',
      ok: okText(f.kpi, 2) && !/^(more |better |higher )?(productivity|efficiency)$/i.test(f.kpi.trim()),
      label: 'A metric that would move',
      fix: 'Name the metric. "Productivity" alone is not one.',
    },
    { k: 'wrong', ok: has(f.wrong), label: 'Failure consequence stated', fix: 'Say what happens when the AI is wrong.' },
    { k: 'oversight', ok: has(f.oversight), label: 'Human check decided', fix: 'Say whether a person reviews the output.' },
  ];
}

/** Each criterion, averaged across the two scorers where both have scored it. */
export function merged(b: Bet): Scores {
  const o = {} as Scores;
  for (const k of LENS_KEYS) {
    o[k] = b.scores[k].map((a, i) => {
      const c = b.scores2 ? b.scores2[k][i] : null;
      return a == null ? null : c == null ? a : (a + c) / 2;
    });
  }
  return o;
}

export function lens(b: Bet): LensScores {
  const m = merged(b);
  const o = {} as LensScores;
  for (const k of LENS_KEYS) o[k] = m[k].every((n) => n != null) ? avg(m[k]) : null;
  return o;
}

export function hasSecond(b: Bet): boolean {
  const s2 = b.scores2;
  return !!s2 && LENS_KEYS.every((k) => s2[k].every((n) => n != null));
}

export function disagreements(b: Bet): Disagreement[] {
  const d: Disagreement[] = [];
  const s2 = b.scores2;
  if (!s2) return d;
  for (const k of LENS_KEYS)
    b.scores[k].forEach((a, i) => {
      const c = s2[k][i];
      if (a != null && c != null && Math.abs(a - c) >= 2) d.push({ k, i, a, c, name: CRIT[k][i]![0] });
    });
  return d;
}

export function confidence(b: Bet): Confidence {
  const pts: Record<ProofLevel, number> = { doc: 2, cor: 1, asm: 0 };
  const s = pts[eff(b.proof.w)] + pts[eff(b.proof.b)] + pts[eff(b.proof.g)];
  return s >= 5 ? 'High' : s >= 3 ? 'Medium' : 'Low';
}

export function readiness(b: Bet): ReadinessSummary {
  const sc = b.ready.map((r) => r.s);
  const ix = (f: (s: number) => boolean) => sc.map((s, i) => (s != null && f(s) ? i : -1)).filter((i) => i >= 0);
  return { scored: sc.filter((n) => n != null).length, blockers: ix((s) => s === 1), weak: ix((s) => s <= 2), gaps: ix((s) => s <= 3) };
}

export function valueCalc(b: Bet): ValueResult {
  const v = b.value;
  const o: ValueResult = { ok: false, flags: [], conf: 'Low', net: [null, null, null], pay: [null, null, null] };
  const base = v.mode === 'money' ? [v.vol, v.per] : [v.vol, v.mins, v.rate];
  if (![...base, ...v.imp, ...v.adopt].every(isNum)) return o;
  // Every input below is a finite number from here on (checked above).
  const vol = v.vol as number;
  const imp = v.imp as number[];
  const adopt = v.adopt as number[];
  const review = v.mode === 'time' && isNum(v.review) ? v.review / 100 : 0;
  const bank = v.mode === 'time' ? (isNum(v.bank) ? v.bank / 100 : 1) : 1;
  const gross = v.mode === 'money' ? vol * (v.per as number) : vol * ((v.mins as number) / 60) * (v.rate as number);
  const build = isNum(v.build) ? v.build : 0;
  const run = isNum(v.run) ? v.run : 0;
  const ramp = isNum(v.ramp) && v.ramp >= 1 ? v.ramp : 1;
  for (let i = 0; i < 3; i++) {
    const steady = gross * (imp[i]! / 100) * (adopt[i]! / 100) * (1 - review) * bank;
    let cum = -build;
    let pay: number | null = null;
    for (let t = 1; t <= 36; t++) {
      cum += steady * Math.min(1, t / ramp) - run;
      if (t === 12) o.net[i] = cum;
      if (pay == null && cum >= 0) pay = t;
    }
    o.pay[i] = pay;
    if (i === 1) o.steady = steady - run;
  }
  o.ok = true;
  const F = (k: string, t: string, bad?: 1) => o.flags.push(bad ? ({ k, t, bad } satisfies ValueFlag) : { k, t });
  if (imp[0] === imp[2] && adopt[0] === adopt[2]) F('single', 'This is a single-point claim. Give a real low and high case.', 1);
  if (!(imp[0]! <= imp[1]! && imp[1]! <= imp[2]! && adopt[0]! <= adopt[1]! && adopt[1]! <= adopt[2]!))
    F('order', 'Low, expected and high are out of order.', 1);
  if (!isNum(v.build) || v.build === 0) F('build', 'No build cost entered. Building, integrating and testing it is never free.', 1);
  if (!isNum(v.run) || v.run === 0) F('run', 'No running cost entered. Licences, usage and support are never zero.', 1);
  if (v.mode === 'time' && (!isNum(v.bank) || v.bank >= 100))
    F('bank', 'You are counting every freed hour as cash. Unless people are redeployed or hiring is avoided, finance will not.');
  if (!isNum(v.ramp)) F('ramp', 'No ramp entered, so this assumes full adoption from the first month.');
  if (adopt[1]! >= 90 || adopt[2]! >= 100) F('adopt', 'This assumes near-total adoption. Early rollouts rarely get there.');
  if (imp[1]! > 50 && eff(b.proof.val) === 'asm') F('imp', 'An improvement above 50% needs proof, not an assumption.');
  if (v.mode === 'time' && review === 0 && b.frame.oversight && b.frame.oversight !== 'none')
    F('review', 'You said people review the output. That review takes time; enter it.');
  if (b.triage.metric !== 'y') F('base', 'You do not fully measure the metric today, so this is a directional estimate.');
  if (o.pay[0] == null) F('neg', 'In your low case this never pays back within three years. Say so in the room before someone else does.');
  o.conf = b.triage.metric === 'y' && eff(b.proof.val) === 'doc' ? 'High' : b.triage.metric === 'n' || eff(b.proof.val) === 'asm' ? 'Low' : 'Medium';
  return o;
}

/** The verdict before the robustness check. */
export function core(b: Bet): Verdict {
  const m = lens(b);
  const t = triage(b);
  const out: Verdict = { code: 'none', label: '', stage: 'triage', why: [], unlock: [], provisional: false, m, conf: confidence(b), fragile: [] };
  if (m.w == null || m.b == null || m.g == null) {
    if (t) {
      out.code = t.code;
      out.label = t.label;
      out.why = t.gaps.length ? t.gaps : ['Nothing in the triage argues against a full pass.'];
      out.unlock = ['Run the full pass to turn this read into a verdict.'];
    } else out.why = ['Answer the seven triage questions for a first read.'];
    return out;
  }
  out.stage = 'deep';
  const fc = frameChecks(b).filter((c) => c.crit && !c.ok);
  const tr = b.triage;
  if (fc.length || tr.bounded === 'n' || tr.owner === 'n') {
    out.code = 'reframe';
    out.why = fc.length ? fc.map((c) => c.fix) : ['Your own triage says it has no clear boundary or owner.'];
    out.unlock = ['Reframe it as one workflow or feature with a start, an end and an owner.'];
    return out;
  }
  const val = valueCalc(b);
  const rd = readiness(b);
  const f = b.frame;
  const ms = m as Record<LensKey, number>;
  if (ms.w < 2.5) {
    out.code = 'reject';
    out.why = ['The prize is too small or too hard to prove to compete for attention this cycle.'];
    out.unlock = ['Come back if the pain grows or becomes measurable.'];
    return out;
  }
  if (val.ok && val.pay[2] == null) {
    out.code = 'reject';
    out.why = ['Even your high case does not pay back within three years.'];
    out.unlock = ['Cut the build cost or find a larger prize.'];
    return out;
  }
  const hold = (w: string, u?: string) => {
    out.why.push(w);
    if (u) out.unlock.push(u);
  };
  for (const k of LENS_KEYS) {
    const need = k === 'w' ? 3.5 : 3;
    if (ms[k] < need) {
      const low = (merged(b)[k] as number[]).map((x, i) => [x, CRIT[k][i]![0].toLowerCase()] as const).sort((x, y) => x[0] - y[0])[0]![1];
      hold(
        LENS[k][0] + ' scores ' + ms[k].toFixed(1) + '. Starting now needs ' + need.toFixed(1) + '.',
        'Raise ' + LENS[k][0].toLowerCase() + ', starting with ' + low + '.',
      );
    }
  }
  if (out.conf === 'Low') hold('The scores rest mostly on assumptions.', 'Name a source for your scores so they count as Corroborated or Documented.');
  const dis = disagreements(b);
  if (dis.length)
    hold(
      'Your two scorers disagree by two points or more on ' + dis.map((d) => d.name.toLowerCase()).join(', ') + '.',
      'Resolve the disagreement on ' + dis[0]!.name.toLowerCase() + ' or record why it stands.',
    );
  for (const i of rd.blockers) hold(READY[i]!.name + ' is a blocker.', READY[i]!.fix(b));
  if (!rd.blockers.length && rd.weak.length >= 2)
    hold(rd.weak.length + ' readiness areas are weak: ' + rd.weak.map((i) => READY[i]!.name.toLowerCase()).join(', ') + '.', READY[rd.weak[0]!]!.fix(b));
  const harm = f.wrong === 'costly' || f.wrong === 'severe';
  if (harm && rd.weak.length < 2)
    for (const i of [3, 4]) if (b.ready[i]!.s === 2) hold('Errors here are costly and ' + READY[i]!.name.toLowerCase() + ' is not ready.', READY[i]!.fix(b));
  if (f.wrong === 'severe' && f.oversight === 'none')
    hold('A severe failure with no human check cannot start now.', 'Put a person in the loop before any output takes effect.');
  if (f.wrong === 'severe' && ms.g >= 3 && ms.g < 3.5) hold('Where failure means harm, governable must reach 3.5.', 'Raise governable before starting.');
  if (val.ok && (val.pay[1] == null || val.pay[1] > 24))
    hold('On your expected numbers it does not pay back within two years.', 'Cut build or running cost, or narrow to the cases with the most value.');
  if (!out.why.length) {
    out.code = 'now';
    out.provisional = !val.ok || rd.scored < READY.length;
    out.why = ['Clears every lens, with named sources behind the scores' + (val.ok ? ' and payback in month ' + String(val.pay[1]) + '.' : '.')];
    if (!val.ok) out.why.push('Provisional: the value has not been sized.');
    if (rd.scored < READY.length) out.why.push('Provisional: readiness is not fully scored.');
    return out;
  }
  out.code = ms.w >= 3 ? 'next' : 'park';
  if (out.code === 'park') out.why.unshift('Not strong enough to schedule.');
  return out;
}

const cloneScores = (s: Scores): Scores => ({ w: [...s.w], b: [...s.b], g: [...s.g] });

/** The verdict, plus a robustness check: does a Now survive one point lower on any single score? */
export function verdict(b: Bet): Verdict {
  const v = core(b);
  if (v.stage !== 'deep' || v.code !== 'now') return v;
  for (const k of LENS_KEYS)
    b.scores[k].forEach((s: Score, i) => {
      if (s != null && s > 1) {
        const s2 = b.scores2 ? b.scores2[k][i] : null;
        const probe: Bet = { ...b, scores: cloneScores(b.scores), scores2: b.scores2 ? cloneScores(b.scores2) : null };
        probe.scores[k][i] = s - 1;
        if (probe.scores2 && s2 != null && s2 > 1) probe.scores2[k][i] = s2 - 1;
        if (core(probe).code !== 'now') v.fragile.push(CRIT[k][i]![0]);
      }
    });
  return v;
}

/** The decisions the brief asks for, with the approver and cost of delay the author entered. */
export function buildAsks(b: Bet): Ask[] {
  const vd = verdict(b);
  const rd = readiness(b);
  const n = b.name || 'this initiative';
  const v = b.value;
  const a: (readonly [AskKey, string])[] = [];
  if (vd.stage !== 'deep') return [];
  const fixes = rd.weak.map((i) => READY[i]!.name.toLowerCase());
  if (vd.code === 'now') {
    a.push(['pilot', 'Approve a controlled pilot of "' + n + '".']);
    if (fixes.length) a.push(['fixes', 'Approve the fixes needed to start responsibly: ' + fixes.join(', ') + '.']);
    a.push(['owner', 'Confirm ' + who(b) + ' as owner, with a weekly review.']);
    if (isNum(v.build) || isNum(v.run))
      a.push([
        'cost',
        'Approve ' +
          (isNum(v.build) ? formatMoney(v.build, v.cur) + ' to build' : '') +
          (isNum(v.build) && isNum(v.run) ? ' and ' : '') +
          (isNum(v.run) ? formatMoney(v.run, v.cur) + ' a month to run' : '') +
          '.',
      ]);
  } else if (vd.code === 'next') {
    a.push(['fixes', 'Approve the work that unlocks "' + n + '". First step: ' + lc(vd.unlock[0] || 'close the gaps listed above') + '.']);
    a.push(['owner', 'Confirm ' + who(b) + ' as the person who closes the gaps.']);
    a.push(['redecide', 'Set a date to decide again.']);
  } else if (vd.code === 'park') a.push(['park', 'Park "' + n + '" and record what would change the decision.']);
  else if (vd.code === 'reject') a.push(['close', 'Close "' + n + '" for this planning cycle.']);
  else if (vd.code === 'reframe') a.push(['reframe', 'Send "' + n + '" back to be reframed as one bounded workflow or feature.']);
  return a.map(([k, t]) => ({ k, t, who: b.asks[k]?.who || '', delay: b.asks[k]?.delay || '' }));
}

/** What the first build has to prove: the assumptions, the target, the stop rule, the fragile score. */
export function mustProve(b: Bet): string[] {
  const v = verdict(b);
  const p: string[] = [];
  for (const k of CLAIM_KEYS)
    if (eff(b.proof[k]) === 'asm' && (k === 'val' ? valueCalc(b).ok : k === 'ready' ? readiness(b).scored : lens(b)[k] != null))
      p.push('That the ' + CLAIMS[k].toLowerCase() + ' hold up. They are still assumed.');
  if (has(b.guard.target)) p.push('That it reaches the target: ' + lc(b.guard.target) + '.');
  if (has(b.guard.pause)) p.push('That the stop rule is never triggered: ' + lc(b.guard.pause) + '.');
  v.fragile.slice(0, 2).forEach((x) => p.push('That ' + x.toLowerCase() + ' is as good as scored. One point lower changes the verdict.'));
  disagreements(b).forEach((d) => p.push('Who is right on ' + d.name.toLowerCase() + ': the scorers gave ' + d.a + ' and ' + d.c + '.'));
  return p;
}

/** Eight conditions for a decision-grade case. A count of conditions, not a score. */
export function caseCheck(b: Bet): CaseCheck {
  const fc = frameChecks(b);
  const m = lens(b);
  const vc = valueCalc(b);
  const rd = readiness(b);
  const asks = buildAsks(b);
  const g = b.guard;
  const scoredAll = m.w != null && m.b != null && m.g != null;
  const asm = CLAIM_KEYS.filter((k) => eff(b.proof[k]) === 'asm');
  const vBad = vc.flags.filter((f) => f.bad);
  const items: CaseItem[] = [
    { ok: fc.every((c) => c.ok), label: 'The bet is fully framed', step: 'frame', fix: fc.find((c) => !c.ok)?.fix },
    { ok: scoredAll, label: 'All nine criteria are scored', step: 'score', fix: 'Score all nine criteria.' },
    {
      ok: scoredAll && !asm.length,
      label: 'Every claim names its source',
      step: asm[0] === 'val' ? 'value' : asm[0] === 'ready' ? 'readiness' : 'score',
      fix: String(asm.length) + ' of 5 claims still count as assumed. Name their sources.',
    },
    {
      ok: scoredAll && hasSecond(b) && !disagreements(b).length,
      label: 'A second person has scored it',
      step: 'score',
      fix: hasSecond(b) ? 'Resolve the scoring disagreements.' : 'Get a second person to score it.',
    },
    { ok: vc.ok && !vBad.length, label: 'Value is a range, net of build and running cost', step: 'value', fix: vc.ok ? vBad[0]?.t : 'Size the value.' },
    {
      ok: rd.scored === READY.length && rd.gaps.every((i) => okText(b.ready[i]!.owner, 1)),
      label: 'Readiness is scored and every gap has an owner',
      step: 'readiness',
      fix: rd.scored < READY.length ? 'Score all six readiness areas.' : 'Give every readiness gap an owner.',
    },
    {
      ok: g.risks.length >= 2 && okText(g.target, 3) && okText(g.pause, 3) && okText(g.owner, 1),
      label: 'Risks, a target and a stop rule are set',
      step: 'safeguards',
      fix: g.risks.length < 2 ? 'Name at least two risks.' : 'Set the target, the stop rule and the risk owner.',
    },
    {
      ok: asks.length > 0 && asks.every((a) => okText(a.who, 1) && okText(a.delay, 3)),
      label: 'Every decision has an approver and a cost of delay',
      step: 'brief',
      fix: asks.length ? 'Fill in who approves and what delay costs.' : 'Finish scoring to generate the decisions.',
    },
  ];
  const met = items.filter((i) => i.ok).length;
  return { items, met, label: met === 8 ? 'Decision-grade' : met >= 6 ? 'Defensible draft' : met >= 3 ? 'Working draft' : 'Opinion' };
}

/** A triage read can travel in a link as seven letters (y, p or n). It carries answers only, never text. */
export function triageFromCode(c: unknown): TriageAnswers | null {
  if (typeof c !== 'string' || !/^[ypn]{7}$/.test(c)) return null;
  const t: TriageAnswers = {};
  TQ.forEach((q, i) => (t[q[0]] = c[i] as 'y' | 'p' | 'n'));
  return t;
}

export function triageCode(t: TriageAnswers | null | undefined): string {
  return TQ.map((q) => (t && t[q[0]]) || '').join('');
}
