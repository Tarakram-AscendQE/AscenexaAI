import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { clip, formatDate, readingTime } from './format';
import { RichText } from './RichText';
import type { DocNode } from './types';

const text = (t: string, marks?: DocNode['marks']): DocNode => ({ type: 'text', text: t, marks });
const para = (...content: DocNode[]): DocNode => ({ type: 'paragraph', content });

describe('RichText', () => {
  it('renders headings one level down, lists, marks and safe links', () => {
    render(
      <RichText
        doc={{
          type: 'doc',
          content: [
            { type: 'heading', attrs: { level: 1 }, content: [text('Section')] },
            para(text('Bold', [{ type: 'bold' }]), text(' and '), text('a link', [{ type: 'link', attrs: { href: 'https://example.com' } }])),
            { type: 'bulletList', content: [{ type: 'listItem', content: [para(text('One'))] }] },
          ],
        }}
      />,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Section' })).toBeInTheDocument();
    expect(screen.getByText('Bold').tagName).toBe('STRONG');
    const link = screen.getByRole('link', { name: /a link/ });
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByRole('listitem')).toHaveTextContent('One');
  });

  it('drops unsafe links and images instead of rendering them', () => {
    const { container } = render(
      <RichText
        doc={{
          type: 'doc',
          content: [
            para(text('click', [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }])),
            { type: 'image', attrs: { src: 'javascript:alert(1)', alt: 'x' } },
            { type: 'image', attrs: { src: '/uploads/blogs/a.png', alt: 'A chart' } },
          ],
        }}
      />,
    );
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('click')).toBeInTheDocument();
    expect(container.querySelectorAll('img')).toHaveLength(1);
    expect(screen.getByRole('img', { name: 'A chart' })).toHaveAttribute('src', '/uploads/blogs/a.png');
  });
});

describe('format helpers', () => {
  it('formats dates in UTC and tolerates bad input', () => {
    expect(formatDate('2026-03-12T23:30:00Z')).toBe('12 March 2026');
    expect(formatDate('not a date')).toBe('');
  });

  it('estimates reading time and clips on a word', () => {
    expect(readingTime({ type: 'doc', content: [para(text('word '.repeat(660)))] })).toBe('3 min read');
    expect(clip('one two three four', 10)).toBe('one two…');
  });
});
