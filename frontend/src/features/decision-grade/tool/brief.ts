/** Text built from a bet: the recommendation line, the plain-text brief and where AscenexaAI could help. */
import {
  buildAsks,
  caseCheck,
  CLAIM_KEYS,
  CLAIMS,
  eff,
  formatMoney,
  hasSecond,
  LENS,
  LENS_KEYS,
  mustProve,
  payText,
  PROOF,
  READY,
  RISKS,
  valueCalc,
  VERD,
  verdict,
  type Bet,
  type Verdict,
} from '../logic';

export const PRODUCT = 'Decision Grade';
export const BRAND = 'AscenexaAI';

export function recLine(b: Bet, v: Verdict): string {
  const n = '“' + (b.name || 'This initiative') + '”';
  if (v.stage !== 'deep') return n + ' has had a triage read only. Run the full pass before taking it to a decision.';
  const lines: Record<Verdict['code'], string> = {
    now: 'Start a controlled pilot of ' + n + ' now.',
    next: 'Hold ' + n + ' as the next initiative. It starts when the conditions below are met.',
    park: 'Park ' + n + '. It is not strong enough to schedule.',
    reject: 'Do not pursue ' + n + ' in this planning cycle.',
    reframe: n + ' is not yet a decision. Reframe it as one bounded workflow or feature first.',
    none: '',
  };
  return lines[v.code];
}

/** The label shown on a verdict stamp. */
export const stampText = (v: Pick<Verdict, 'stage' | 'label' | 'code'>): string => (v.stage === 'triage' && v.label ? v.label : VERD[v.code]);

/** The whole brief as plain text, for pasting into email or a document. */
export function briefText(b: Bet): string {
  const v = verdict(b);
  const cc = caseCheck(b);
  const c = valueCalc(b);
  const f = b.frame;
  const g = b.guard;
  const L: string[] = [];
  L.push(
    'AI INITIATIVE DECISION BRIEF' + (b.org ? ' / ' + b.org : ''),
    b.name || 'Untitled initiative',
    '',
    'VERDICT: ' + (v.stage === 'triage' && v.label ? 'TRIAGE READ, ' + v.label : VERD[v.code]).toUpperCase(),
    recLine(b, v),
    ...v.why.map((x) => '- ' + x),
  );
  if (v.fragile.length) L.push('Fragile: one point lower on ' + v.fragile.join(', ').toLowerCase() + ' would change it.');
  if (v.unlock.length && v.code !== 'now') L.push('What would change it: ' + v.unlock.slice(0, 3).join(' '));
  L.push(
    '',
    'THE INITIATIVE',
    'Starts when: ' + (f.from || 'not stated'),
    'Ends when: ' + (f.to || 'not stated'),
    'Owner: ' + (f.owner || 'not named'),
    'Metric: ' + (f.kpi || 'not stated'),
    '',
    'SCORES',
    ...LENS_KEYS.map((k) => LENS[k][0] + ': ' + (v.m[k] == null ? 'not scored' : v.m[k].toFixed(1))),
    'Confidence: ' + v.conf + '. ' + (hasSecond(b) ? 'Two scorers.' : 'One scorer.'),
  );
  if (c.ok)
    L.push(
      '',
      'VALUE AFTER TWELVE MONTHS (net of build and running cost)',
      ...['Low', 'Expected', 'High'].map((n, i) => n + ': ' + formatMoney(c.net[i], b.value.cur) + ', payback ' + payText(c.pay[i])),
    );
  L.push(
    '',
    'READINESS',
    ...b.ready.map(
      (r, i) =>
        READY[i]!.name +
        ': ' +
        (r.s == null ? 'not scored' : String(r.s)) +
        (r.s != null && r.s <= 3 ? '. Fix: ' + READY[i]!.fix(b) + ' Owner: ' + (r.owner || 'not assigned') : ''),
    ),
  );
  L.push(
    '',
    'RISKS AND CONTROLS',
    ...(g.risks.length ? g.risks.map((r) => r + ': ' + RISKS[r]![0] + '.') : ['None named.']),
    'Target: ' + (g.target || 'not set'),
    'Stop rule: ' + (g.pause || 'not set'),
  );
  L.push(
    '',
    'EVIDENCE',
    ...CLAIM_KEYS.map((k) => CLAIMS[k] + ': ' + PROOF[eff(b.proof[k])][0] + (eff(b.proof[k]) === 'asm' ? '' : ' (' + b.proof[k].src + ')')),
  );
  const mp = mustProve(b);
  if (mp.length) L.push('', 'WHAT THE FIRST BUILD MUST PROVE', ...mp.map((x) => '- ' + x));
  L.push(
    '',
    'DECISIONS REQUIRED',
    ...buildAsks(b).map((a, i) => String(i + 1) + '. ' + a.t + ' Approver: ' + (a.who || 'not named') + '. Cost of delay: ' + (a.delay || 'not stated')),
  );
  L.push(
    '',
    'Case status: ' + cc.label + ', ' + String(cc.met) + ' of 8 conditions met. Self-assessment; sources not audited.',
    'Prepared with ' + PRODUCT + ' by ' + BRAND + '.',
  );
  return L.join('\n');
}

export interface NextStep {
  to: string;
  title: string;
  status: string;
  why: string;
}

/**
 * Where the firm behind the tool could help. Never printed, never required, and built only from
 * what the brief already shows.
 */
export function nextSteps(b: Bet, v: Verdict): NextStep[] {
  const rd = b.ready;
  const c = valueCalc(b);
  const out: NextStep[] = [];
  const low = (i: number) => rd[i]!.s != null && rd[i]!.s <= 3;
  const add = (to: string, title: string, status: string, why: string) => {
    if (out.length < 3 && !out.some((x) => x.to === to)) out.push({ to, title, status, why });
  };
  if (v.stage !== 'deep' || v.code === 'reframe')
    add(
      '/services#approach',
      'Understand the work',
      'How an engagement starts',
      'A bet needs a boundary, an owner and a baseline before it needs a build. Our engagements start there.',
    );
  if (low(4) || low(3))
    add(
      '/services#assurance',
      'AI assurance & quality engineering',
      'Service',
      (low(4) && low(3) ? 'Evaluation and guardrails are gaps.' : low(4) ? 'Evaluation is a gap.' : 'Guardrails are a gap.') +
        ' We build test sets from real cases and help define the evidence a launch decision needs.',
    );
  if (low(2) || low(1))
    add(
      '/services#integration',
      'Enterprise integration & modernisation',
      'Service',
      (low(1) ? 'Data and content' : 'The build path') + ' is a gap. We connect AI to the systems and sources it depends on.',
    );
  if (low(5))
    add(
      '/ai-dlc#skills',
      'AI-DLC skill programs',
      'Programs in development',
      'People are a gap. Our skill programs are being built around practical work and engineering judgement.',
    );
  if (c.ok && c.conf === 'Low')
    add(
      '/solutions#ai-economics',
      'AI Economics & Outcomes',
      'Solution area',
      'The value still rests on assumptions. This solution area connects the full cost of AI work with accepted outcomes.',
    );
  if (v.stage === 'deep' && v.code === 'now')
    add(
      b.type === 'product' ? '/services#product' : '/services#agentic',
      b.type === 'product' ? 'AI product development' : 'Agentic workflow engineering',
      'Service',
      'The case holds. If you want a partner for the pilot, we build and evaluate in small increments.',
    );
  if (!out.length) add('/services', 'How we work', 'Services', 'Start focused, build carefully, keep improving.');
  return out;
}
