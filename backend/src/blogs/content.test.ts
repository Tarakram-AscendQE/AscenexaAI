import { describe, expect, it } from 'vitest';
import { parseBlogInput, slugify, toBlog, toRecord, uploadedImageNames } from './content.ts';

describe('slugify', () => {
  it('makes URL-safe slugs', () => {
    expect(slugify('  AI-DLC: What we learned (2026)! ')).toBe('ai-dlc-what-we-learned-2026');
    expect(slugify('Café déjà vu')).toBe('cafe-deja-vu');
  });
});

describe('toBlog', () => {
  it('reads the previous site’s rows: topic and type inside the content JSON, tags as JSON text', () => {
    const blog = toBlog({
      blog_id: '7',
      author_id: 3,
      title: 'T',
      slug: 't',
      excerpt: null,
      content: JSON.stringify({ type: 'doc', content: [], topic: 'AI-DLC', blogType: 'Case Study' }),
      cover_image_url: null,
      tags: '["AI-DLC","doc","x"]',
      created_at: '2026-01-02 03:04:05',
      updated_at: new Date('2026-01-02T03:04:05Z'),
      published_at: '2026-01-02 03:04:05',
      author_name: 'nag@example.com',
    });
    expect(blog).toMatchObject({ blog_id: 7, topic: 'AI-DLC', type: 'Case Study', tags: ['AI-DLC', 'x'], excerpt: '', created_at: '2026-01-02T03:04:05Z' });
  });

  it('wraps plain-text content in a paragraph', () => {
    const blog = toBlog({
      blog_id: 1,
      author_id: null,
      title: 'T',
      slug: 't',
      excerpt: '',
      content: 'hello',
      cover_image_url: '',
      tags: null,
      created_at: '',
      updated_at: '',
      published_at: '',
    });
    expect(blog.content).toEqual({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'hello' }] }] });
    expect(blog.author_name).toBe('AscenexaAI');
  });
});

describe('parseBlogInput', () => {
  const doc = (node: object) => ({ content: { type: 'doc', content: [node] } });

  it('rejects javascript: links and images', () => {
    expect(() => parseBlogInput(doc({ type: 'text', text: 'x', marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }] }))).toThrow(/Links/);
    expect(() => parseBlogInput(doc({ type: 'image', attrs: { src: 'javascript:alert(1)' } }))).toThrow(/Images/);
    expect(() => parseBlogInput({ cover_image_url: 'data:image/svg+xml;base64,AAAA' })).toThrow(/Images/);
  });

  it('accepts safe links, uploaded images and http images', () => {
    expect(() => parseBlogInput(doc({ type: 'text', text: 'x', marks: [{ type: 'link', attrs: { href: 'https://example.com' } }] }))).not.toThrow();
    expect(parseBlogInput({ cover_image_url: '/uploads/blogs/a.png' }).cover_image_url).toBe('/uploads/blogs/a.png');
  });

  it('limits and de-duplicates tags', () => {
    expect(parseBlogInput({ tags: ['a', ' a ', 'b', 3] }).tags).toEqual(['a', 'b']);
  });

  it('rejects over-long titles and non-text fields', () => {
    expect(() => parseBlogInput({ title: 'x'.repeat(301) })).toThrow(/too long/);
    expect(() => parseBlogInput({ title: 5 })).toThrow(/must be text/);
  });
});

describe('toRecord', () => {
  it('stores topic and type inside the content and adds them to the tags', () => {
    const r = toRecord(parseBlogInput({ title: 'T', topic: 'AI-DLC', type: 'Field note', tags: ['x'], content: { type: 'doc', content: [] } }), 't');
    expect(JSON.parse(r.content)).toMatchObject({ topic: 'AI-DLC', blogType: 'Field note' });
    expect(JSON.parse(r.tags)).toEqual(['x', 'AI-DLC', 'Field note']);
    expect(r.excerpt).toBeNull();
  });
});

it('finds uploaded images referenced by an article', () => {
  const names = uploadedImageNames(
    { cover_image_url: '/uploads/blogs/blog_1_a.png', content: { type: 'doc', content: [{ type: 'image', attrs: { src: '/uploads/blogs/blog_2_b.webp' } }] } },
    '/uploads/blogs',
  );
  expect(names).toEqual(['blog_1_a.png', 'blog_2_b.webp']);
});
