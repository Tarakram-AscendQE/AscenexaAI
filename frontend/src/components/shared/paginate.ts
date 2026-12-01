/** Splitting a list into pages, shared by every paginated list (the blog, the studio). */

/** Items per page: two rows of three cards. */
export const PAGE_SIZE = 6;

export interface PageSlice<T> {
  /** The items on the current page. */
  visible: T[];
  /** The page actually shown: the one asked for, kept within 1..pages. */
  current: number;
  /** Total pages, at least 1. */
  pages: number;
}

/** The items for `page`, with the page kept in range (a list that shrinks never shows an empty page). */
export function paginate<T>(items: readonly T[], page: number, size = PAGE_SIZE): PageSlice<T> {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), pages);
  return { visible: items.slice((current - 1) * size, current * size), current, pages };
}
