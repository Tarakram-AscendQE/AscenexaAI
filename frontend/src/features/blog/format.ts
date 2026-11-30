/** Display helpers for articles. */
import type { DocNode } from './types';

/** "12 March 2026". Empty for a missing or unreadable date. */
export function formatDate(isoDate: string): string {
  if (!isoDate) return '';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/** The visible text of a document, blocks separated by spaces. */
export function plainText(node: DocNode | undefined): string {
  if (!node) return '';
  if (typeof node.text === 'string') return node.text;
  return (node.content ?? []).map(plainText).join(' ');
}

/** About 220 words a minute, at least one minute. */
export function readingTime(doc: DocNode | undefined): string {
  const words = plainText(doc).split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 220))} min read`;
}

/** Shortens to a whole word, adding an ellipsis. */
export function clip(text: string, max: number): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 20)).trimEnd() + '…';
}

/** Images on the page come only from this site or over https. */
export function safeImageSrc(src: unknown): string | null {
  if (typeof src !== 'string') return null;
  const s = src.trim();
  if (s.startsWith('/') && !s.startsWith('//')) return s;
  if (/^https:\/\//i.test(s)) return s;
  if (/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(s)) return s;
  return null;
}
