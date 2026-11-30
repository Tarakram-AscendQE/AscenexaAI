import type { VerdictCode } from '@/features/decision-grade/logic';
import { verdictText } from './verdict';
import { cx } from '@/lib/cx';

const SIZE = {
  // [normal label, long label]
  md: ['text-[30px] tracking-[.05em]', 'text-[18px] tracking-[.03em]'],
  sm: ['text-[19px] tracking-[.05em]', 'text-[14px] tracking-[.03em]'],
} as const;

interface StampProps {
  code: VerdictCode;
  label: string;
  size?: 'md' | 'sm';
  /** Play the landing animation (a verdict that just changed). */
  hit?: boolean;
}

/** The verdict stamp: a rotated, double-ruled label in the verdict's colour. */
export function Stamp({ code, label, size = 'md', hit }: StampProps) {
  const long = label.length > 9 ? 1 : 0;
  return (
    <span
      data-stamp=""
      data-verdict={code}
      className={cx(
        'inline-block -rotate-3 rounded-[5px] border-current font-sans leading-none font-bold whitespace-nowrap uppercase outline-1 outline-current outline-solid forced-colors:forced-color-adjust-none',
        size === 'md' ? 'border-[3px] px-3.5 pt-[9px] pb-2 outline-offset-[3px]' : 'border-2 px-[9px] pt-1.5 pb-[5px] outline-offset-2',
        SIZE[size][long],
        verdictText(code),
        hit && 'motion-safe:animate-stamp-hit',
      )}
    >
      {label}
    </span>
  );
}
