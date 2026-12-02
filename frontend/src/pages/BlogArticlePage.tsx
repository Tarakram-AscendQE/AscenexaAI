import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Page } from '@/components/layout/Page';
import { Band } from '@/components/ui/Band';
import { actions, buttons, more, plainPage, wrap } from '@/components/ui/classes';
import { DEFAULT_CLOSING } from '@/components/ui/closing';
import { ClosingBand } from '@/components/ui/PageHead';
import { blogApi } from '@/features/blog/api';
import { BlogCard } from '@/features/blog/BlogCard';
import { clip, formatDate, readingTime, safeImageSrc } from '@/features/blog/format';
import { RichText } from '@/features/blog/RichText';
import type { Blog } from '@/features/blog/types';
import { LoadingBlock } from '@/components/shared/loader/LoadingScreen';
import { errorNotice, tag, tagQuiet } from '@/features/blog/ui';
import { useLoad } from '@/features/blog/useLoad';
import { copyText } from '@/lib/clipboard';
import { site } from '@/config/site';

/** Related reading: same topic first, then same type, then newest. */
function related(blog: Blog, all: Blog[]): Blog[] {
  const score = (b: Blog) => (blog.topic && b.topic === blog.topic ? 2 : 0) + (blog.type && b.type === blog.type ? 1 : 0);
  return all
    .filter((b) => b.blog_id !== blog.blog_id)
    .map((b, i) => ({ b, s: score(b), i }))
    .sort((x, y) => y.s - x.s || x.i - y.i)
    .slice(0, 3)
    .map((x) => x.b);
}

/** One article. The page is a static shell; the article is fetched by its slug. */
export default function BlogArticlePage() {
  const { slug = '' } = useParams();
  const { value, retry } = useLoad(slug, () => blogApi.get(slug));
  const { value: list } = useLoad('all', () => blogApi.list());
  const [copied, setCopied] = useState(false);
  const load =
    value.state === 'ready'
      ? value.data
        ? { state: 'ready' as const, blog: value.data, related: list.state === 'ready' ? related(value.data, list.data) : [] }
        : { state: 'missing' as const }
      : value;

  // The pre-rendered head is the generic one; name the article once it has loaded.
  const article = value.state === 'ready' ? value.data : null;
  useEffect(() => {
    if (!article) return;
    document.title = `${article.title} | ${site.name}`;
    document.head.querySelector('meta[name="description"]')?.setAttribute('content', clip(article.excerpt || article.title, 160));
  }, [article]);

  if (load.state === 'missing' || load.state === 'error' || load.state === 'loading') {
    return (
      <Page>
        <div className={plainPage}>
          {load.state === 'loading' && (
            <>
              <h1 className="sr-only">Article</h1>
              <LoadingBlock text="Loading the article…" />
            </>
          )}
          {load.state === 'missing' && (
            <>
              <h1>This article is not here.</h1>
              <p className="leading-[1.55] text-slate">It may have been renamed or taken down.</p>
            </>
          )}
          {load.state === 'error' && (
            <>
              <h1>The article could not be loaded.</h1>
              <p className={errorNotice} role="alert">
                {load.message}
              </p>
            </>
          )}
          {load.state !== 'loading' && (
            <div className={`${actions} mt-7`}>
              {load.state === 'error' && (
                <button type="button" className={buttons.navy} onClick={retry}>
                  Try again
                </button>
              )}
              <Link className={load.state === 'error' ? buttons.line : buttons.navy} to="/blogs">
                See all articles
              </Link>
            </div>
          )}
        </div>
      </Page>
    );
  }

  const { blog } = load;
  const cover = safeImageSrc(blog.cover_image_url);
  const date = formatDate(blog.published_at || blog.created_at);
  const updated = formatDate(blog.updated_at);
  const extraTags = blog.tags.filter((t) => t !== blog.topic && t !== blog.type);

  const share = async () => {
    if (await copyText(window.location.href)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <Page>
      <article>
        <header className="border-b border-line bg-mist pt-14 pb-12 max-[720px]:pt-10 max-[720px]:pb-9">
          <div className={wrap}>
            <Link className={`${more} text-[15.5px]`} to="/blogs">
              All articles
            </Link>
            {(blog.topic || blog.type) && (
              <p className="mt-7 flex flex-wrap gap-2">
                {blog.topic && <span className={tag}>{blog.topic}</span>}
                {blog.type && <span className={tagQuiet}>{blog.type}</span>}
              </p>
            )}
            <h1 className="mt-4 max-w-[22ch] text-[clamp(36px,5vw,60px)] leading-[1.04] tracking-[-.035em]">{blog.title}</h1>
            {blog.excerpt && <p className="mt-5 max-w-[60ch] text-lead">{blog.excerpt}</p>}
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-[15.5px] text-slate">
              <span>
                By <strong className="text-navy">{blog.author_name}</strong>
              </span>
              {date && <time dateTime={blog.published_at || blog.created_at}>{date}</time>}
              <span>{readingTime(blog.content)}</span>
              <button
                type="button"
                className="cursor-pointer rounded-md border-[1.5px] border-control bg-white px-3 py-1.5 text-[15px] font-bold text-navy hover:border-navy"
                onClick={() => void share()}
              >
                {copied ? 'Link copied' : 'Copy link'}
              </button>
              <span className="sr-only" aria-live="polite">
                {copied ? 'Link copied to the clipboard.' : ''}
              </span>
            </div>
          </div>
        </header>

        <div className={`${wrap} pt-12 pb-20 max-[720px]:pt-9`}>
          {cover && <img src={cover} alt="" className="mb-11 block h-auto max-h-[560px] w-full max-w-[920px] rounded-lg border border-line object-cover" />}
          <RichText doc={blog.content} />
          {(extraTags.length > 0 || (updated && updated !== date)) && (
            <footer className="mt-14 flex max-w-[68ch] flex-col gap-3 border-t border-line pt-6 text-[15.5px] text-slate">
              {extraTags.length > 0 && (
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-navy">Tags</span>
                  {extraTags.map((t) => (
                    <span key={t} className={tagQuiet}>
                      {t}
                    </span>
                  ))}
                </p>
              )}
              {updated && updated !== date && <p>Last updated {updated}.</p>}
            </footer>
          )}
        </div>
      </article>

      {load.related.length > 0 && (
        <Band tone="mist" className="border-t border-line">
          <h2 className="mb-9 text-subtitle">Keep reading</h2>
          <div className="grid grid-cols-3 gap-6 max-[980px]:grid-cols-2 max-[640px]:grid-cols-[minmax(0,1fr)]">
            {load.related.map((b) => (
              <BlogCard key={b.blog_id} blog={b} headingLevel="h3" />
            ))}
          </div>
        </Band>
      )}
      <ClosingBand {...DEFAULT_CLOSING} />
    </Page>
  );
}
