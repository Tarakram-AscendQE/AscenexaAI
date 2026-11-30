/**
 * Shared Tailwind class sets for patterns used across many pages. Kept as plain strings so they can
 * be combined with cx() and are picked up by Tailwind's class scanner.
 */

/** The centred page column. */
export const wrap = 'mx-auto max-w-[1180px] px-6';

/** A bold underlined "more" link. Colours follow the section theme (green on light, lime on navy). */
export const more = 'font-bold text-(--more) underline decoration-2 underline-offset-[5px] hover:text-(--more-hover)';

const button =
  'inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-md border-2 px-5.5 py-[13px] text-[16px] leading-[1.2] font-bold no-underline';

export const buttons = {
  navy: `${button} border-navy bg-navy text-white hover:border-ink hover:bg-ink`,
  lime: `${button} border-lime bg-lime text-navy hover:border-lime-hover hover:bg-lime-hover`,
  line: `${button} border-navy bg-transparent text-navy hover:bg-navy hover:text-white`,
  lineOnNavy: `${button} border-[#7b8c98] bg-transparent text-white hover:border-white`,
} as const;

/** A row of buttons or links. */
export const actions = 'flex flex-wrap items-center gap-3';

/** A list with short green dashes as markers. */
export const ticks =
  "flex flex-col gap-2.5 *:relative *:pl-5.5 *:before:absolute *:before:top-[.62em] *:before:left-0 *:before:h-[3px] *:before:w-2.5 *:before:bg-green *:before:content-['']";

/** Two-column definition list: a bold term and a slate description. */
export const keylist = 'border-t border-line';
export const keylistItem =
  'grid grid-cols-[230px_minmax(0,1fr)] items-start gap-x-6 gap-y-2 border-b border-line py-4.5 max-[640px]:grid-cols-[minmax(0,1fr)] [&>span:last-child]:text-slate';

/** Body copy blocks. */
export const prose = '[&_p]:max-w-[62ch] [&_p]:text-[18.5px] [&_p+p]:mt-4';

/** Two-column split: heading or intro on the left, content on the right. */
export const split = 'grid grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] items-start gap-x-18 gap-y-10 max-[860px]:grid-cols-[minmax(0,1fr)]';

/** Three equal columns with a navy rule above each. */
export const trio = 'grid grid-cols-3 gap-8 max-[820px]:grid-cols-[minmax(0,1fr)]';
export const trioItem = 'border-t-2 border-navy pt-5 [&_h3]:mb-2 [&_h3]:text-[22px] [&_h3]:leading-[1.2] [&_h3]:tracking-[-.015em] [&_p]:text-slate';

export const muted = 'text-slate';
export const small = 'text-[15px]';

/** Simple text pages (privacy, not found). */
export const plainPage =
  'mx-auto max-w-[1180px] px-6 pt-18 pb-24 [&_h1]:mb-5 [&_h1]:text-[clamp(36px,5vw,56px)] [&_h1]:leading-[1.05] [&_h1]:tracking-[-.035em] [&_h2]:mt-9 [&_h2]:mb-2.5 [&_h2]:text-[24px] [&_h2]:tracking-[-.015em] [&_p]:max-w-[66ch] [&_p]:text-[18px] [&_p+p]:mt-3.5';

/** Numbered steps (a real sequence), on navy. */
export const steps3 =
  'grid grid-cols-3 gap-8 [counter-reset:s] max-[760px]:grid-cols-[minmax(0,1fr)] *:border-t-2 *:border-navy-line *:pt-5 *:[counter-increment:s] *:before:mb-3.5 *:before:block *:before:text-[44px] *:before:leading-none *:before:font-bold *:before:tracking-[-.03em] *:before:text-lime *:before:content-[counter(s)] [&_h3]:mb-2 [&_h3]:text-[22px] [&_h3]:tracking-[-.015em] [&_p]:text-on-navy';
