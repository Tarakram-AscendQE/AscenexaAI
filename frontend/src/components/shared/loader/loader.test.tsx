import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BrandLoader } from './BrandLoader';
import { LoadingBlock, LoadingScreen } from './LoadingScreen';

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
