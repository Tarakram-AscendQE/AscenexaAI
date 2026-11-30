/** Tailwind class sets shared by the blog pages and the studio. They follow the contact form's look. */

export const field = 'flex flex-col gap-[7px] text-[16px] font-bold text-navy';
export const hint = 'text-[14.5px] font-normal text-slate';
export const input = 'w-full rounded-md border-[1.5px] border-control bg-white px-3 py-[11px] text-[16px] font-normal text-ink disabled:bg-mist';

/** A topic or type label. */
export const tag = 'inline-block rounded-[3px] border-[1.5px] border-green bg-lime-wash px-2 py-[3px] text-[13px] leading-[1.2] font-bold text-green';
export const tagQuiet = 'inline-block rounded-[3px] border-[1.5px] border-control px-2 py-[3px] text-[13px] leading-[1.2] font-bold text-slate';

/** A filter chip; pressed state comes from aria-pressed. */
export const chip =
  'rounded-full border-[1.5px] border-control bg-white px-[15px] py-2 text-[15.5px] leading-[1.2] text-ink hover:border-navy aria-pressed:border-navy aria-pressed:bg-navy aria-pressed:text-white forced-colors:aria-pressed:outline-2 forced-colors:aria-pressed:-outline-offset-2 forced-colors:aria-pressed:outline-[Highlight]';

/** Status and error messages. */
export const notice = 'rounded-md border border-line bg-mist px-4.5 py-4 text-[16px]';
export const errorNotice = 'rounded-md border-[1.5px] border-stop bg-stop-bg px-4 py-3 text-[15.5px] text-ink';

/** Small buttons for the studio's toolbars and card actions. */
const smallBtn =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] border-[1.5px] px-3 py-[7px] text-[15px] leading-[1.2] font-bold no-underline disabled:cursor-not-allowed disabled:opacity-55';
export const btnSm = {
  primary: `${smallBtn} border-navy bg-navy text-white hover:bg-ink`,
  ghost: `${smallBtn} border-control bg-white text-navy hover:border-navy`,
  danger: `${smallBtn} border-stop bg-white text-stop hover:bg-stop-bg`,
  dangerSolid: `${smallBtn} border-stop bg-stop text-white`,
} as const;
