import { Link } from 'react-router';
import { more } from '@/components/ui/classes';
import { clip, formatDate, safeImageSrc } from './format';
import type { Blog } from './types';
import { tag } from './ui';

/** An article in a list: cover, topic, title, summary and date. The whole card is one link. */
export function BlogCard({ blog, headingLevel = 'h2' }: { blog: Blog; headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel;
  const cover = safeImageSrc(blog.cover_image_url);
  const date = formatDate(blog.published_at || blog.created_at);
  return (
    <Link
      to={`/blogs/${encodeURIComponent(blog.slug || String(blog.blog_id))}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-line bg-white text-ink no-underline hover:border-navy"
    >
      <span className="relative block aspect-[16/9] overflow-hidden border-b border-line bg-navy">
        {cover ? (
          <img src={cover} alt="" loading="lazy" decoding="async" className="block size-full object-cover" />
        ) : (
          <span className="flex size-full items-end p-5 text-[15px] font-bold text-lime" aria-hidden="true">
            {blog.topic || 'AscenexaAI'}
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col gap-3 p-6">
        {(blog.topic || blog.type) && (
          <span className="flex flex-wrap gap-2">
            {blog.topic && <span className={tag}>{blog.topic}</span>}
            {blog.type && <span className="text-[14.5px] text-slate">{blog.type}</span>}
          </span>
        )}
        <Heading className="text-[21px] leading-[1.25] tracking-[-.015em]">{blog.title}</Heading>
        {blog.excerpt && <span className="text-[16px] text-slate">{clip(blog.excerpt, 180)}</span>}
        <span className="mt-auto flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pt-2">
          {date && <span className="text-[14.5px] text-slate">{date}</span>}
          <span className={more}>
            Read<span className="sr-only">: {blog.title}</span>
          </span>
        </span>
      </span>
    </Link>
  );
}
