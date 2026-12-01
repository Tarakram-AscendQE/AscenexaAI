/** Layout and button classes for the studio's bar and screens. */
import { wrap } from '@/components/ui/classes';

/** The studio's page column, under the bar. */
export const studioBody = `${wrap} pt-10 pb-24 max-[720px]:pt-7`;

/** Top-bar buttons: compact, one solid primary and quiet outlines. */
const btnShape =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border-[1.5px] leading-none font-bold whitespace-nowrap no-underline disabled:cursor-not-allowed disabled:opacity-55';
const barBtn = `${btnShape} h-10 px-4 text-[15px]`;
const primaryColours = 'border-navy bg-navy text-white hover:border-ink hover:bg-ink';
export const barButton = {
  primary: `${barBtn} ${primaryColours}`,
  /** The page's main action (New article): one size up. */
  primaryLarge: `${btnShape} h-12 px-5 text-[16px] ${primaryColours}`,
  outline: `${barBtn} border-control bg-white text-navy hover:border-navy`,
  danger: `${barBtn} border-stop bg-white text-stop hover:bg-stop-bg`,
} as const;

/** A quiet text-and-icon action on the left of the bar (back to the list). */
export const barLink =
  'inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border-0 bg-transparent px-2 text-[15px] font-bold text-navy no-underline hover:bg-wash';
