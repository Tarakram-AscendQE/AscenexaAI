import { act, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BrandLoader } from './BrandLoader';
import { LoadingBlock, LoadingScreen } from './LoadingScreen';
import { useMinimumTime, withMinimumTime } from './minimumTime';

describe('brand loader', () => {
  it('is decorative beside text, and a status when it carries its own label', () => {
    const { container, rerender } = render(<BrandLoader />);
    expect(container.querySelector('.brand-loader')).toHaveAttribute('aria-hidden', 'true');
    rerender(<BrandLoader label="Loading articles" />);
    expect(screen.getByRole('status', { name: 'Loading articles' })).toBeInTheDocument();
  });

  it('sits on a navy tile on light pages and draws bare on navy, sized by height', () => {
    const { container, rerender } = render(<BrandLoader size={52} />);
    expect(container.querySelector('rect')).toHaveAttribute('fill', '#101e2c');
    expect(container.querySelector('.brand-loader')).toHaveStyle({ width: '52px', height: '52px' });
    rerender(<BrandLoader size={66} surface="dark" />);
    expect(container.querySelector('rect')).toBeNull();
    expect(container.querySelector('.brand-loader')).toHaveClass('brand-loader--glow');
    expect(container.querySelector('.brand-loader')).toHaveStyle({ width: '72px', height: '66px' });
  });

  it('gives every loader its own clip paths', () => {
    const { container } = render(
      <>
        <BrandLoader />
        <BrandLoader />
      </>,
    );
    const ids = [...container.querySelectorAll('clipPath')].map((c) => c.id);
    expect(new Set(ids).size).toBe(4);
    for (const path of container.querySelectorAll('path')) expect(ids).toContain(/url\(#(.+)\)/.exec(path.getAttribute('clip-path') ?? '')?.[1]);
  });

  it('announces what is loading', () => {
    render(<LoadingBlock text="Loading articles…" />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading articles…');
  });

  it('covers the screen on navy', () => {
    render(<LoadingScreen text="Opening the studio…" />);
    expect(screen.getByRole('status')).toHaveClass('fixed', 'inset-0', 'bg-navy');
    expect(screen.getByRole('status')).toHaveTextContent('Opening the studio…');
  });
});

describe('minimum display time', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] }));
  afterEach(() => vi.useRealTimers());

  it('holds a fast result until the minimum has passed', async () => {
    let value = '';
    void withMinimumTime(Promise.resolve('data'), performance.now(), 1600).then((v) => (value = v));
    await vi.advanceTimersByTimeAsync(1599);
    expect(value).toBe('');
    await vi.advanceTimersByTimeAsync(1);
    expect(value).toBe('data');
  });

  it('holds a failure too, and adds nothing once the minimum has passed', async () => {
    let error: unknown = null;
    void withMinimumTime(Promise.reject(new Error('offline')), performance.now(), 1600).catch((e: unknown) => (error = e));
    await vi.advanceTimersByTimeAsync(1000);
    expect(error).toBeNull();
    await vi.advanceTimersByTimeAsync(600);
    expect(error).toEqual(new Error('offline'));

    const work = Promise.resolve(1);
    expect(withMinimumTime(work, performance.now() - 2000, 1600)).toBe(work);
  });

  it('reports when the minimum has passed since a moment', async () => {
    const { result } = renderHook(() => useMinimumTime(performance.now(), 1600));
    expect(result.current).toBe(false);
    await act(() => vi.advanceTimersByTimeAsync(1600));
    expect(result.current).toBe(true);
    expect(renderHook(() => useMinimumTime(0, 0)).result.current).toBe(true);
  });
});
