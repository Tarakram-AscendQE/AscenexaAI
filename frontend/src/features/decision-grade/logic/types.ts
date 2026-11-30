/**
 * Decision Grade domain types.
 * A "bet" is one AI initiative being assessed. Every bet that enters the tool is rebuilt by
 * `sanitize()` so these shapes can be trusted inside the app.
 */

export type LensKey = 'w' | 'b' | 'g';
export type TriageKey = 'bounded' | 'owner' | 'metric' | 'inputs' | 'caught' | 'quarter' | 'payback';
export type TriageAnswer = 'y' | 'p' | 'n';
export type TriageAnswers = Partial<Record<TriageKey, TriageAnswer>>;
export type ProofLevel = 'doc' | 'cor' | 'asm';
export type ClaimKey = 'w' | 'b' | 'g' | 'val' | 'ready';
export type VerdictCode = 'now' | 'next' | 'park' | 'reject' | 'reframe' | 'none';
export type SampleKey = 'claims' | 'priorauth' | 'assistant';
export type BetType = 'workflow' | 'product';
export type WrongConsequence = '' | 'caught' | 'costly' | 'severe';
export type Oversight = '' | 'all' | 'sample' | 'none';
export type ValueMode = 'time' | 'money';
export type AskKey = 'pilot' | 'fixes' | 'owner' | 'cost' | 'redecide' | 'park' | 'close' | 'reframe';
export type StepKey = 'triage' | 'frame' | 'score' | 'value' | 'readiness' | 'safeguards' | 'brief';
export type Confidence = 'High' | 'Medium' | 'Low';

/** A score from 1 to 5, or null when not yet scored. */
export type Score = number | null;
export type Scores = Record<LensKey, Score[]>;

export interface Proof {
  l: ProofLevel;
  src: string;
}

export interface Frame {
  from: string;
  to: string;
  owner: string;
  users: string;
  kpi: string;
  wrong: WrongConsequence;
  oversight: Oversight;
}

export interface ValueInputs {
  mode: ValueMode;
  vol: number | null;
  mins: number | null;
  rate: number | null;
  per: number | null;
  /** Low, expected, high (percent). */
  imp: (number | null)[];
  /** Low, expected, high (percent). */
  adopt: (number | null)[];
  review: number | null;
  bank: number | null;
  build: number | null;
  run: number | null;
  ramp: number | null;
  cur: string;
}

export interface ReadyItem {
  s: Score;
  owner: string;
}

export interface Guard {
  risks: string[];
  target: string;
  pause: string;
  owner: string;
}

export interface AskInput {
  who: string;
  delay: string;
}

export interface Bet {
  id: string;
  name: string;
  org: string;
  sample: SampleKey | '';
  type: BetType;
  triage: TriageAnswers;
  frame: Frame;
  scores: Scores;
  scores2: Scores | null;
  scorer2: string;
  proof: Record<ClaimKey, Proof>;
  value: ValueInputs;
  ready: ReadyItem[];
  guard: Guard;
  asks: Partial<Record<AskKey, AskInput>>;
}

export interface TriageRead {
  code: Exclude<VerdictCode, 'reject' | 'none'>;
  label: string;
  gaps: string[];
  pts: number;
}

export interface FrameCheck {
  k: string;
  crit?: 1;
  ok: boolean;
  label: string;
  fix: string;
}

export type LensScores = Record<LensKey, number | null>;

export interface Verdict {
  code: VerdictCode;
  label: string;
  stage: 'triage' | 'deep';
  why: string[];
  unlock: string[];
  provisional: boolean;
  m: LensScores;
  conf: Confidence;
  fragile: string[];
}

export interface Disagreement {
  k: LensKey;
  i: number;
  a: number;
  c: number;
  name: string;
}

export interface ReadinessSummary {
  scored: number;
  blockers: number[];
  weak: number[];
  gaps: number[];
}

export interface ValueFlag {
  k: string;
  t: string;
  bad?: 1;
}

export interface ValueResult {
  ok: boolean;
  flags: ValueFlag[];
  conf: Confidence;
  /** Net position after 12 months: low, expected, high. */
  net: (number | null)[];
  /** Payback month (1..36) or null: low, expected, high. */
  pay: (number | null)[];
  /** Expected monthly net once ramped. */
  steady?: number;
}

export interface Ask {
  k: AskKey;
  t: string;
  who: string;
  delay: string;
}

export interface CaseItem {
  ok: boolean;
  label: string;
  step: StepKey;
  fix: string | undefined;
}

export interface CaseCheck {
  items: CaseItem[];
  met: number;
  label: 'Decision-grade' | 'Defensible draft' | 'Working draft' | 'Opinion';
}
