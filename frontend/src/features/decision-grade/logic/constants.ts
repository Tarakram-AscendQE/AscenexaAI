/**
 * Decision Grade reference data: lenses, criteria, readiness areas, triage questions, risks.
 * The verdict bars are judgement calls by the authors and have not been calibrated against outcomes.
 */
import type { Bet, ClaimKey, LensKey, ProofLevel, SampleKey, StepKey, TriageKey, VerdictCode } from './types';
import { lc, okText } from './text';

export const LENS_KEYS: readonly LensKey[] = ['w', 'b', 'g'];

/** [name, question] */
export const LENS: Record<LensKey, readonly [string, string]> = {
  w: ['Worth it', 'Is the prize real, and can you prove it quickly?'],
  b: ['Buildable', 'Can it be built and run with what you have?'],
  g: ['Governable', 'Can you contain it when it is wrong?'],
};

/** [criterion, what 1 means, what 5 means] */
export const CRIT: Record<LensKey, readonly (readonly [string, string, string])[]> = {
  w: [
    ['Pain today', 'A minor irritation', 'A problem leadership already tracks and funds'],
    ['Measurability', 'No number would show the change', 'A measured KPI with a baseline'],
    ['Speed to proof', 'A year before any evidence', 'Evidence within one quarter'],
  ],
  b: [
    ['Inputs', 'The data or content is unknown, scattered or blocked', 'Identified, owned and reachable'],
    ['Fit', 'Needs deep changes across several systems', 'Slots into the current workflow or product'],
    ['Team', 'Nobody available who has built and tested AI in production', 'A team that has shipped and evaluated AI before'],
  ],
  g: [
    ['Blast radius', 'A wrong output reaches customers or decisions unchecked', 'Errors are caught before they matter'],
    ['Data exposure', 'Sensitive data with no agreed handling', 'Low sensitivity, or handling already agreed'],
    ['Rules', 'Heavy, unresolved regulatory questions', 'Light, or already cleared'],
  ],
};

/** The owner's name if it is a real one, otherwise "the owner". */
export const who = (b: Pick<Bet, 'frame'>): string => (b.frame.owner && okText(b.frame.owner, 1) ? b.frame.owner : 'the owner');

export interface ReadinessArea {
  name: string;
  short: string;
  question: string;
  at1: string;
  at3: string;
  at5: string;
  fix: (b: Bet) => string;
}

export const READY: readonly ReadinessArea[] = [
  {
    name: 'Owner and decisions',
    short: 'Owner',
    question: 'Does one person own the outcome and can they decide quickly?',
    at1: 'No owner; success is undefined',
    at3: 'A sponsor exists; ownership is part-time',
    at5: 'A named owner, agreed success criteria, fast decisions',
    fix: (b) => 'Confirm ' + who(b) + ' as the single owner and write down what success means' + (b.frame.kpi ? ' for ' + lc(b.frame.kpi) : '') + '.',
  },
  {
    name: 'Data and content',
    short: 'Data',
    question: 'Is what the AI needs available, current and looked after?',
    at1: 'Sources unidentified or blocked',
    at3: 'Sources known; quality uneven; access needs coordination',
    at5: 'Sources owned, current and reachable',
    fix: () => 'List every source the AI will read, name a steward for each and agree how often it is refreshed.',
  },
  {
    name: 'Build and run',
    short: 'Build',
    question: 'Is there an approved place to build it, connect it and log what it does?',
    at1: 'No approved platform; integration points unknown',
    at3: 'A platform exists; integration or logging is incomplete',
    at5: 'Approved platform, a thin integration path, logging ready',
    fix: (b) =>
      'Agree the platform and the thinnest route into ' + (b.type === 'product' ? 'the product' : 'the workflow') + ', with logging on from the first day.',
  },
  {
    name: 'Guardrails',
    short: 'Guard',
    question: 'Are security, privacy and approval paths settled?',
    at1: 'Risk and security are not engaged',
    at3: 'Engaged and supportive; approval path undefined',
    at5: 'Decision rights, approvals and controls are written down',
    fix: () => 'Get security, privacy and risk to agree who approves launch and what they need to see first.',
  },
  {
    name: 'Evaluation',
    short: 'Eval',
    question: 'Can you test how the AI behaves before launch and watch it after?',
    at1: 'No test cases, no pass mark, no monitoring',
    at3: 'Some testing possible; no agreed pass mark',
    at5: 'A test set of real cases, a pass mark and a review rhythm',
    fix: (b) =>
      'Build a test set from real cases' + (b.frame.from ? ' of "' + lc(b.frame.from) + '"' : '') + ', agree the pass mark and review results weekly.',
  },
  {
    name: 'People',
    short: 'People',
    question: 'Are roles clear and are the first users ready?',
    at1: 'Roles unclear; users resistant or unaware',
    at3: 'Roles roughly known; users open; no support plan',
    at5: 'Roles written down; users trained and supported',
    fix: (b) =>
      'Name who builds, who reviews and who supports' + (b.frame.users ? ' ' + lc(b.frame.users) : ' the first users') + ', and train them before launch.',
  },
];

/** [key, question, what to do if the answer is not yes] */
export const TQ: readonly (readonly [TriageKey, string, string])[] = [
  ['bounded', 'Can you say in one sentence where it starts and where it ends?', 'Narrow it until you can.'],
  ['owner', 'Is there one named person who can say yes or no to it?', 'Find the owner before anything else.'],
  ['metric', 'Is there a number that would move, and do you measure it today?', 'Pick the metric and start measuring it now.'],
  ['inputs', 'Does the data or content it needs exist, and can you reach it?', 'Confirm the sources and who controls access.'],
  ['caught', 'When it is wrong, will the error be caught before it does harm?', 'Design the human check before the AI.'],
  ['quarter', 'Could a first version be in real hands within a quarter?', 'Cut scope until a first version fits in a quarter.'],
  ['payback', 'Would it plausibly pay back its build and running cost within two years?', 'Size the value before you spend on it.'],
];

/** [label, explanation] */
export const PROOF: Record<ProofLevel, readonly [string, string]> = {
  doc: ['Documented', 'You can point to a document, data or system.'],
  cor: ['Corroborated', 'At least two people or sources agree.'],
  asm: ['Assumed', 'One view, or a guess.'],
};
export const PROOF_LEVELS: readonly ProofLevel[] = ['doc', 'cor', 'asm'];

export const CLAIMS: Record<ClaimKey, string> = {
  w: 'Worth-it scores',
  b: 'Buildable scores',
  g: 'Governable scores',
  val: 'Value numbers',
  ready: 'Readiness scores',
};
export const CLAIM_KEYS: readonly ClaimKey[] = ['w', 'b', 'g', 'val', 'ready'];

/** risk -> [starting control, what to watch] */
export const RISKS: Record<string, readonly [string, string]> = {
  'Wrong or made-up answers': ['Test on real cases before launch; keep a person reviewing until the pass mark holds', 'Share of outputs corrected in review'],
  'Sensitive data exposure': ['Limit what the model can see, mask personal data and log every access', 'Access to restricted data, by user and day'],
  'Unfair or biased outcomes': ['Compare outcomes across groups before launch and on a schedule', 'Outcome gap between groups'],
  'Misuse or prompt injection': ['Restrict inputs and actions, and test with hostile prompts', 'Blocked or flagged requests'],
  'Over-reliance by users': ['Keep the human decision explicit and sample accepted outputs', 'Share of outputs accepted without edits'],
  'Cost spike or outage': ['Set a spend cap and keep a manual fallback', 'Cost per case and downtime'],
  'Regulatory breach': ['Get a written ruling on the open questions before launch', 'Open compliance questions and their age'],
};
export const RISK_NAMES: readonly string[] = Object.keys(RISKS);

export const VERD: Record<VerdictCode, string> = {
  now: 'Now',
  next: 'Next',
  park: 'Park',
  reject: 'Not this cycle',
  reframe: 'Reframe',
  none: 'Unscored',
};

/** Names that sound like a programme rather than one bet. */
export const BROAD =
  /\b(enterprise[- ]wide|company[- ]wide|organi[sz]ation[- ]wide|every (team|function|department|employee)|all (teams|functions|departments|employees)|any question)\b/i;

/** [sample key, industry] */
export const SAMPLES: readonly (readonly [SampleKey, string])[] = [
  ['claims', 'Insurance'],
  ['priorauth', 'Healthcare'],
  ['assistant', 'Software'],
];

export const STEPS: readonly (readonly [StepKey, string])[] = [
  ['triage', 'Triage'],
  ['frame', 'Frame'],
  ['score', 'Score'],
  ['value', 'Value'],
  ['readiness', 'Readiness'],
  ['safeguards', 'Safeguards'],
  ['brief', 'Brief'],
];

/** Maximum number of the visitor's own (non-sample) bets. */
export const MAX_OWN_BETS = 5;
/** Maximum number of stored bets, samples included. */
export const MAX_STORED_BETS = 12;
