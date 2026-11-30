import { isNum } from './text';

/** Keep a currency symbol short and free of markup or whitespace. */
export const cleanCur = (c: unknown): string => (typeof c === 'string' ? c.replace(/[<>&"'`\\\s]/g, '').slice(0, 4) : '');

const one = (n: number) => n.toFixed(1).replace(/\.0$/, '');

/**
 * Format an amount compactly. With ₹ / Rs / INR the amount is shown in lakh (L) and crore (Cr);
 * otherwise in thousands (K) and millions (M).
 */
export function formatMoney(n: number | null | undefined, cur: string): string {
  if (!isNum(n)) return '';
  const s = n < 0 ? '−' : '';
  const a = Math.abs(n);
  const c = cleanCur(cur) || '$';
  if (/^(₹|rs\.?|inr)$/i.test(c))
    return s + c + (a >= 9995000 ? one(a / 1e7) + ' Cr' : a >= 99950 ? one(a / 1e5) + ' L' : Math.round(a).toLocaleString('en-IN'));
  return s + c + (a >= 999500 ? one(a / 1e6) + 'M' : a >= 1e4 ? String(Math.round(a / 1e3)) + 'K' : Math.round(a).toLocaleString('en-US'));
}

export const payText = (p: number | null | undefined): string => (p == null ? 'no payback in 3 years' : 'month ' + String(p));
