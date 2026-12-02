import { useMemo, useState } from 'react';
import { Page } from '@/components/layout/Page';
import { LoadingBlock } from '@/components/shared/loader/LoadingScreen';
import { paginate } from '@/components/shared/paginate';
import { Pagination } from '@/components/shared/Pagination';
import { Band } from '@/components/ui/Band';
import { buttons } from '@/components/ui/classes';
import { DEFAULT_CLOSING } from '@/components/ui/closing';
import { ClosingBand, PageHead } from '@/components/ui/PageHead';
import { blogApi } from '@/features/blog/api';
import { BlogCard } from '@/features/blog/BlogCard';
import { plainText } from '@/features/blog/format';
import type { Blog } from '@/features/blog/types';
import { chip, errorNotice, input, notice } from '@/features/blog/ui';
import { useLoad } from '@/features/blog/useLoad';

const NONE: Blog[] = [];

/** The public blog: every published article, newest first, with a topic filter and search. */
export default function BlogsPage() {
  const { value: load, retry } = useLoad('all', () => blogApi.list());
  const [topic, setTopic] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const blogs = load.state === 'ready' ? load.data : NONE;
  const topics = useMemo(() => [...new Set(blogs.map((b) => b.topic).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [blogs]);
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogs.filter(
      (b) =>
        (!topic || b.topic === topic) &&
        (!q || [b.title, b.excerpt, b.topic, b.type, ...b.tags].some((v) => v.toLowerCase().includes(q)) || plainText(b.content).toLowerCase().includes(q)),
    );
  }, [blogs, topic, search]);
  const { visible, current, pages } = paginate(shown, page);

  const pickTopic = (t: string) => {
    setTopic(t);
    setPage(1);
  };
  const goTo = (p: number) => {
    setPage(p);
    document.getElementById('articles')?.scrollIntoView();
  };

  return (
    <Page>
      <PageHead
        title="Notes from the build."
        lead="What we learn shipping AI products, agentic workflows and AI-DLC engineering: field notes, guides and the occasional case study, written by the people doing the work."
      />
      <Band id="articles" inner="flex flex-col gap-9">
        {load.state === 'ready' && blogs.length > 0 && (
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
            {topics.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <span className="text-[15px] font-bold text-navy" id="topic-label">
                  Topic
                </span>
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby="topic-label">
                  {['', ...topics].map((t) => (
                    <button key={t || 'all'} type="button" className={chip} aria-pressed={topic === t} onClick={() => pickTopic(t)}>
                      {t || 'All'}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <label className="flex w-full max-w-[340px] flex-col gap-2.5 text-[15px] font-bold text-navy">
              Search articles
              <input
                className={`${input} placeholder:text-slate`}
                type="search"
                placeholder="Search by title, topic or keyword"
                value={search}
                maxLength={120}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </label>
          </div>
        )}

        <div aria-live="polite">
          {load.state === 'loading' && <LoadingBlock text="Loading articles…" />}
          {load.state === 'error' && (
            <div className={`${errorNotice} flex flex-wrap items-center justify-between gap-4`} role="alert">
              <span>{load.message}</span>
              <button type="button" className={buttons.line} onClick={retry}>
                Try again
              </button>
            </div>
          )}
          {load.state === 'ready' && blogs.length === 0 && <p className={notice}>The first articles are on their way. Check back soon.</p>}
          {load.state === 'ready' && blogs.length > 0 && shown.length === 0 && (
            <div className={`${notice} flex flex-wrap items-center justify-between gap-4`}>
              <span>No articles match that search.</span>
              <button
                type="button"
                className={buttons.line}
                onClick={() => {
                  setSearch('');
                  pickTopic('');
                }}
              >
                Show all articles
              </button>
            </div>
          )}
          {load.state === 'ready' && shown.length > 0 && (
            <p className="sr-only">
              {shown.length} {shown.length === 1 ? 'article' : 'articles'}
            </p>
          )}
        </div>

        {visible.length > 0 && (
          <div>
            <div className="grid grid-cols-3 gap-6 max-[980px]:grid-cols-2 max-[640px]:grid-cols-[minmax(0,1fr)]">
              {visible.map((b) => (
                <BlogCard key={b.blog_id} blog={b} />
              ))}
            </div>
            <Pagination page={current} pages={pages} onPage={goTo} label="Article pages" />
          </div>
        )}
      </Band>
      <ClosingBand {...DEFAULT_CLOSING} />
    </Page>
  );
}
