import type { VerdictCode } from '@/features/decision-grade/logic';

const COLOUR: Record<VerdictCode, string> = {
  now: 'text-go',
  next: 'text-hold',
  park: 'text-park',
  reject: 'text-stop',
  reframe: 'text-stop',
  none: 'text-slate',
};

/** Text colour for a verdict, for places that show it without a stamp. */
export const verdictText = (code: VerdictCode) => COLOUR[code];
