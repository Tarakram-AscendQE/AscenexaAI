/** Small text and number helpers shared by the Decision Grade rules. */

const PLACEHOLDER = /^(tbd|tba|n\/?a|na|none|unknown|todo|test|asdf+|x+|\?+|-+|\.+)$/i;

export const has = (s: unknown): s is string => typeof s === 'string' && s.trim().length > 0;

/** Lower-case the first letter and drop trailing full stops, for use mid-sentence. */
export const lc = (s: string | null | undefined): string => {
  const t = (s || '').trim().replace(/[.]+$/, '');
  return t.charAt(0).toLowerCase() + t.slice(1);
};

/** True when `s` is real text (not a placeholder like "TBD") with at least `words` words of 2+ letters. */
export const okText = (s: unknown, words: number): boolean =>
  has(s) &&
  !PLACEHOLDER.test(s.trim()) &&
  s
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 1).length >= words;

export const isNum = (n: unknown): n is number => typeof n === 'number' && isFinite(n);

export const avg = (a: number[]): number => a.reduce((s, n) => s + n, 0) / a.length;
