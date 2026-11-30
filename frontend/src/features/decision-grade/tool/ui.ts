/**
 * Tailwind class sets for the Decision Grade tool: a quiet working sheet on the left, a verdict
 * stamp and case status that react on the right. Print variants turn the brief into two clean A4 pages.
 */

export const eyebrow = 'text-[14px] font-bold text-green';
export const small = 'text-[14.5px] print:text-[12px]';
export const muted = 'text-slate';
export const smallMuted = `${small} ${muted}`;
export const lede = 'max-w-[62ch] text-slate';

export const stack = 'flex flex-col gap-3.5';
export const row = 'flex flex-wrap items-center gap-3';
export const grid2 = 'grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5';
export const tri = 'grid grid-cols-3 gap-2';
export const tablewrap = 'relative overflow-x-auto';

export const sheet = 'rounded-lg border border-line bg-white p-6';
export const sheetStack = `${sheet} ${stack}`;
/** Headings inside a sheet. */
export const sheetH2 = 'text-[23px] leading-[1.25] tracking-[-.015em]';
export const sheetH3 = 'text-[17px] leading-[1.3]';
/** A heading with no size of its own in v1 (the browser's h3 size). */
export const plainH3 = 'text-[1.17em]';

const btnBase = 'inline-block cursor-pointer rounded-[5px] border-[1.5px] leading-[1.25] font-bold no-underline';
export const btn = {
  primary: `${btnBase} border-navy bg-navy px-[17px] py-2.5 text-white hover:bg-ink`,
  ghost: `${btnBase} border-control bg-transparent px-[17px] py-2.5 text-navy hover:border-navy`,
  primarySm: `${btnBase} border-navy bg-navy px-[11px] py-1.5 text-[14.5px] text-white hover:bg-ink`,
  ghostSm: `${btnBase} border-control bg-transparent px-[11px] py-1.5 text-[14.5px] text-navy hover:border-navy`,
} as const;
/** A <label> styled as a button (wraps a hidden file input). */
export const labelBtnFocus = 'focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-green';

export const field = 'flex flex-col gap-[5px] text-[15px] font-bold text-navy';
export const hint = 'text-[14px] font-normal text-slate';
export const input = 'w-full rounded-[5px] border-[1.5px] border-control bg-white px-2.5 py-[9px] font-normal text-ink';
/** The approver and cost-of-delay inputs on the brief: smaller, and hidden when printed. */
export const briefInput =
  'w-full rounded-sm border border-control bg-white px-2 py-[5px] text-[14.5px] font-normal text-ink max-[760px]:text-[16px] print:hidden';

const onState = 'forced-colors:outline-2 forced-colors:-outline-offset-2 forced-colors:outline-[Highlight]';
export const chips = 'flex flex-wrap gap-1.5';
export const chip = (on: boolean) =>
  on
    ? `cursor-pointer rounded-full border-[1.5px] border-navy bg-navy px-[13px] py-1.5 text-[14.5px] font-bold text-white ${onState}`
    : 'cursor-pointer rounded-full border-[1.5px] border-control bg-white px-[13px] py-1.5 text-[14.5px] hover:border-navy';
export const seg = 'inline-flex overflow-hidden rounded-[5px] border-[1.5px] border-control';
export const segButton = (on: boolean) =>
  on
    ? `h-9 w-10 cursor-pointer border-0 border-r border-control bg-navy font-bold text-white tabular-nums last:border-r-0 ${onState}`
    : 'h-9 w-10 cursor-pointer border-0 border-r border-control bg-white tabular-nums last:border-r-0 hover:bg-lime-wash';

const tagBase = 'inline-block rounded-[3px] border-[1.5px] px-[7px] py-px text-[13px] font-bold';
export const tag = `${tagBase} border-control text-slate`;
export const tagStop = `${tagBase} border-stop text-stop`;
export const note = 'rounded-[5px] bg-wash px-3 py-2.5 text-[15px]';
export const flag = (bad?: boolean) =>
  bad
    ? 'rounded-r-[5px] border-l-3 border-stop bg-stop-bg px-3 py-[9px] text-[15px]'
    : 'rounded-r-[5px] border-l-3 border-hold bg-hold-bg px-3 py-[9px] text-[15px]';

/** A list with short dashes as markers (styles its <li> children). */
export const plainList =
  "flex flex-col gap-1.5 *:relative *:pl-[15px] *:text-[15px] *:before:absolute *:before:top-[.66em] *:before:left-0 *:before:h-0.5 *:before:w-[7px] *:before:bg-slate *:before:content-[''] print:*:text-[12px] print:*:before:[print-color-adjust:exact]";
export const factsList =
  "flex flex-col gap-1.5 *:relative *:pl-[15px] *:text-[16px] *:before:absolute *:before:top-[.66em] *:before:left-0 *:before:h-[3px] *:before:w-[7px] *:before:bg-green *:before:content-['']";

export const dot = (kind: 'ok' | 'no' | 'warn') =>
  `mt-0.5 grid size-[19px] flex-none place-items-center rounded-full font-sans text-[11px] leading-none font-bold text-white ${kind === 'ok' ? 'bg-go' : kind === 'no' ? 'bg-stop' : 'bg-hold'}`;

export const railbox = 'flex flex-col gap-3 rounded-lg border border-line bg-white p-4.5';

/** Tables: compact on the brief. */
export const table = (compact?: boolean) =>
  compact
    ? 'w-full border-collapse text-[15px] [&_td]:border-b [&_td]:border-line [&_td]:px-2 [&_td]:py-1.5 [&_td]:text-left [&_td]:align-top [&_td]:text-[14.5px] [&_th]:border-b [&_th]:border-line [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-left [&_th]:align-top [&_th]:text-[14.5px] [&_th]:font-bold [&_th]:text-slate print:[&_td]:text-[12px] print:[&_th]:text-[12px]'
    : 'w-full border-collapse text-[15px] [&_td]:border-b [&_td]:border-line [&_td]:px-2.5 [&_td]:py-2 [&_td]:text-left [&_td]:align-top [&_th]:border-b [&_th]:border-line [&_th]:px-2.5 [&_th]:py-2 [&_th]:text-left [&_th]:align-top [&_th]:text-[14px] [&_th]:font-bold [&_th]:text-slate';

export const kv = 'm-0 grid grid-cols-[130px_minmax(0,1fr)] gap-x-3 gap-y-1 text-[15px] print:text-[12px] [&_dd]:m-0 [&_dt]:text-slate';

/** The tool's step navigation buttons. */
export const stepButton = (on: boolean) =>
  on
    ? `cursor-pointer rounded-[5px] border border-transparent bg-navy px-2.5 py-[7px] text-[15px] font-bold text-white max-[760px]:px-2 max-[760px]:py-1.5 max-[760px]:text-[14px] ${onState}`
    : 'cursor-pointer rounded-[5px] border border-transparent bg-transparent px-2.5 py-[7px] text-[15px] text-slate hover:border-control hover:text-navy max-[760px]:px-2 max-[760px]:py-1.5 max-[760px]:text-[14px]';

export const summary = 'min-h-7 cursor-pointer py-1';
