import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { LoadingBlock } from '@/components/shared/loader/LoadingScreen';
import { paginate } from '@/components/shared/paginate';
import { Pagination } from '@/components/shared/Pagination';
import { ApiError, blogApi } from '../api';
import { clip, formatDate, safeImageSrc } from '../format';
import type { Blog, StudioSession } from '../types';
import { btnSm, errorNotice, notice } from '../ui';
import { useLoad } from '../useLoad';
import { barButton, studioBody } from './bar';
import { EyeIcon, ExternalLinkIcon, PencilIcon, PlusIcon, SearchIcon, TrashIcon } from './icons';
import { StudioBar } from './StudioBar';

interface DashboardProps {
  session: StudioSession;
  flash: string;
  onWrite: () => void;
  /** Open an article in the editor: read-only (preview) or straight into editing. */
  onOpen: (blog: Blog, readOnly: boolean) => void;
  onSignOut: () => void;
  onExpired: () => void;
}

const NONE: Blog[] = [];

/** A quiet text-and-icon action in a card's footer. */
const actionShape =
  'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border-0 bg-transparent px-2 text-[15px] font-bold no-underline disabled:cursor-not-allowed disabled:opacity-55';
const cardAction = `${actionShape} text-navy hover:bg-wash`;
const cardDelete = `${actionShape} ml-auto text-stop hover:bg-stop-bg`;

/** Every article, newest first: search, preview, edit, open the live page, and a two-step delete. */
export function StudioDashboard({ session, flash, onWrite, onOpen, onSignOut, onExpired }: DashboardProps) {
  const { value: load, retry, update } = useLoad('studio', () => blogApi.list());
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [confirming, setConfirming] = useState<number | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [status, setStatus] = useState(flash);

  const blogs = load.state === 'ready' ? load.data : NONE;
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? blogs.filter((b) => [b.title, b.slug, b.excerpt, b.topic, b.type].some((v) => v.toLowerCase().includes(q))) : blogs;
  }, [blogs, search]);
  const { visible, current, pages } = paginate(shown, page);

  const remove = async (blog: Blog) => {
    setBusy(blog.blog_id);
    try {
      await blogApi.remove(blog.blog_id);
      update((all) => all.filter((b) => b.blog_id !== blog.blog_id));
      setStatus(`“${blog.title}” was deleted.`);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        onExpired();
        return;
      }
      setStatus(e instanceof Error ? e.message : 'The article could not be deleted.');
    } finally {
      setBusy(null);
      setConfirming(null);
    }
  };

  return (
    <>
      <StudioBar
        actions={
          <>
            <span className="text-[15px] text-slate max-[520px]:hidden">{session.displayName}</span>
            <button type="button" className={barButton.outline} onClick={onSignOut}>
              Sign out
            </button>
          </>
        }
      />
      <div className={`${studioBody} flex flex-col gap-8`}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div>
            <h1 className="text-[clamp(36px,4.6vw,52px)] leading-[1.02] tracking-[-.034em]">Articles</h1>
            <p className="mt-3 max-w-[60ch] text-[18px] text-slate">
              Published articles appear on the <Link to="/blogs">blog</Link> straight away.
            </p>
          </div>
          <button type="button" className={barButton.primaryLarge} onClick={onWrite}>
            <PlusIcon />
            New article
          </button>
        </div>

        <p className={status ? notice : 'sr-only'} role="status">
          {status}
        </p>

        {load.state === 'ready' && blogs.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="relative w-full max-w-[380px]">
              <label className="sr-only" htmlFor="studio-search">
                Search articles
              </label>
              <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate">
                <SearchIcon />
              </span>
              <input
                id="studio-search"
                className="h-12 w-full rounded-lg border-[1.5px] border-control bg-white pr-3 pl-11 text-[16px] text-ink placeholder:text-slate"
                type="search"
                placeholder="Search by title, address or summary"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <p className="text-[15.5px] text-slate tabular-nums">
              {shown.length} {shown.length === 1 ? 'article' : 'articles'}
            </p>
          </div>
        )}

        {load.state === 'loading' && <LoadingBlock text="Loading articles…" />}
        {load.state === 'error' && (
          <div className={`${errorNotice} flex flex-wrap items-center justify-between gap-4`} role="alert">
            <span>{load.message}</span>
            <button type="button" className={btnSm.ghost} onClick={retry}>
              Try again
            </button>
          </div>
        )}
        {load.state === 'ready' && blogs.length === 0 && (
          <div className="flex flex-col items-start gap-4 rounded-xl border-[1.5px] border-dashed border-control bg-white p-8">
            <h2 className="text-[22px] tracking-[-.015em]">No articles yet</h2>
            <p className="max-w-[56ch] text-[16px] text-slate">Write the first one: it goes live on the blog as soon as you publish it.</p>
            <button type="button" className={barButton.primary} onClick={onWrite}>
              <PlusIcon />
              Write the first article
            </button>
          </div>
        )}
        {load.state === 'ready' && blogs.length > 0 && shown.length === 0 && <p className={notice}>No articles match that search.</p>}

        {visible.length > 0 && (
          <div>
            <ul
              id="studio-articles"
              className="grid scroll-mt-24 grid-cols-3 gap-6 max-[1040px]:grid-cols-2 max-[680px]:grid-cols-[minmax(0,1fr)]"
              aria-label="Articles"
            >
              {visible.map((b) => (
                <ArticleCard
                  key={b.blog_id}
                  blog={b}
                  confirming={confirming === b.blog_id}
                  busy={busy === b.blog_id}
                  onPreview={() => onOpen(b, true)}
                  onEdit={() => onOpen(b, false)}
                  onDelete={() => setConfirming(b.blog_id)}
                  onConfirm={() => void remove(b)}
                  onCancel={() => setConfirming(null)}
                />
              ))}
            </ul>
            <Pagination
              page={current}
              pages={pages}
              onPage={(p) => {
                setPage(p);
                document.getElementById('studio-articles')?.scrollIntoView();
              }}
              label="Article pages"
            />
          </div>
        )}
      </div>
    </>
  );
}

interface CardProps {
  blog: Blog;
  confirming: boolean;
  busy: boolean;
  onPreview: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}

/** One article: cover and title open it read-only; the footer holds the actions. */
function ArticleCard({ blog: b, confirming, busy, onPreview, onEdit, onDelete, onConfirm, onCancel }: CardProps) {
  const cover = safeImageSrc(b.cover_image_url);
  const live = `/blogs/${encodeURIComponent(b.slug)}`;
  return (
    <li className="flex flex-col overflow-hidden rounded-xl border border-line bg-white">
      {/* The title button below carries the name; this is a larger target for the pointer only. */}
      <button
        type="button"
        className="block aspect-[16/9] cursor-pointer overflow-hidden border-0 bg-navy p-0"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onPreview}
      >
        {cover ? (
          <img src={cover} alt="" loading="lazy" className="block size-full object-cover" />
        ) : (
          <span className="flex size-full items-end p-5 text-left text-[15px] font-bold text-lime">{b.topic || 'No cover image'}</span>
        )}
      </button>

      <div className="flex flex-1 flex-col gap-2.5 px-6 pt-5 pb-4">
        {b.topic && <p className="text-[14px] font-bold text-green">{b.topic}</p>}
        <h2 className="text-[21px] leading-[1.22] tracking-[-.015em]">
          <button
            type="button"
            className="cursor-pointer border-0 bg-transparent p-0 text-left font-bold text-navy hover:underline hover:decoration-2 hover:underline-offset-4"
            onClick={onPreview}
          >
            {b.title}
          </button>
        </h2>
        <p className="line-clamp-2 text-[16px] text-slate">{b.excerpt ? clip(b.excerpt, 160) : 'No summary.'}</p>
        <p className="mt-auto pt-2 text-[14px] break-all text-slate">{live}</p>
        <p className="border-t border-line pt-3 text-[14px] text-slate">
          {b.author_name} · {formatDate(b.published_at || b.created_at)}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1 border-t border-line px-4 py-2.5" role="group" aria-label={`Actions for ${b.title}`}>
        {confirming ? (
          <>
            <span className="mr-auto pl-2 text-[15px] text-ink">Delete this article?</span>
            <button type="button" className={btnSm.ghost} disabled={busy} onClick={onCancel}>
              Cancel
            </button>
            <button type="button" className={btnSm.dangerSolid} disabled={busy} onClick={onConfirm}>
              {busy ? 'Deleting…' : 'Confirm delete'}
            </button>
          </>
        ) : (
          <>
            <button type="button" className={cardAction} onClick={onEdit}>
              <PencilIcon size={16} />
              Edit
            </button>
            <button type="button" className={cardAction} onClick={onPreview}>
              <EyeIcon size={16} />
              Preview
            </button>
            <a className={cardAction} href={live} target="_blank" rel="noopener noreferrer" title="Open the live article">
              <ExternalLinkIcon size={16} />
              <span className="sr-only">Open the live article (new tab)</span>
            </a>
            <button type="button" className={cardDelete} onClick={onDelete}>
              <TrashIcon size={16} />
              Delete
            </button>
          </>
        )}
      </div>
    </li>
  );
}
