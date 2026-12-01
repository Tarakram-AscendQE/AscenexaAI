import { describe, expect, it } from 'vitest';
import { PAGE_SIZE, paginate } from './paginate';

const items = Array.from({ length: 14 }, (_, i) => i + 1);

describe('paginate', () => {
  it('shows six items per page by default', () => {
    expect(PAGE_SIZE).toBe(6);
    expect(paginate(items, 1)).toEqual({ visible: [1, 2, 3, 4, 5, 6], current: 1, pages: 3 });
    expect(paginate(items, 3)).toEqual({ visible: [13, 14], current: 3, pages: 3 });
  });

  it('keeps the page in range, so a shrinking list never shows an empty page', () => {
    expect(paginate(items, 9).current).toBe(3);
    expect(paginate(items, 0).current).toBe(1);
    expect(paginate(items, Number.NaN).current).toBe(1);
    expect(paginate([], 2)).toEqual({ visible: [], current: 1, pages: 1 });
  });

  it('takes another page size', () => {
    expect(paginate(items, 2, 10).visible).toEqual([11, 12, 13, 14]);
  });
});
