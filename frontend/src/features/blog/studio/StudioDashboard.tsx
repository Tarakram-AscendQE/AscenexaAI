import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { buttons } from '@/components/ui/classes';
import { ApiError, blogApi } from '../api';
import { clip, formatDate, safeImageSrc } from '../format';
import { Pagination } from '../Pagination';
import type { Blog, StudioSession } from '../types';
import { btnSm, errorNotice, input, notice, tag } from '../ui';
import { useLoad } from '../useLoad';

const PER_PAGE = 6;

interface DashboardProps {
  session: StudioSession;
  flash: string;
  onWrite: () => void;
  onOpen: (blog: Blog, readOnly: boolean) => void;
  onSignOut: () => void;
  onExpired: () => void;
}

const NONE: Blog[] = [];

/** Every article, newest first, with search, view, edit and a two-step delete. */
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
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const current = Math.min(page, pages);
  const visible = shown.slice((current - 1) * PER_PAGE, current * PER_PAGE);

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
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div>
          <p className="text-[15px] text-slate">
            Signed in as <strong className="text-navy">{session.displayName}</strong>
          </p>
          <h1 className="mt-1.5 text-[clamp(32px,4vw,44px)] leading-[1.05] tracking-[-.03em]">Blog studio</h1>
          <p className="mt-2.5 max-w-[60ch] text-[17px] text-slate">
            Articles you publish here appear on the <Link to="/blogs">blog</Link> straight away.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" className={buttons.navy} onClick={onWrite}>
            Write an article
          </button>
          <button type="button" className={buttons.line} onClick={onSignOut}>
            Sign out
          </button>
        </div>
      </div>

      <p className={status ? notice : 'sr-only'} role="status">
        {status}
      </p>

      {load.state === 'ready' && blogs.length > 0 && (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <label className="flex w-full max-w-[380px] flex-col gap-2.5 text-[15px] font-bold text-navy">
            Search your articles
            <input
              className={input}
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </label>
          <p className="text-[15.5px] text-slate">
            {shown.length} {shown.length === 1 ? 'article' : 'articles'}
          </p>
        </div>
      )}

      {load.state === 'loading' && (
        <p className={notice} role="status">
          Loading articles…
        </p>
      )}
      {load.state === 'error' && (
        <div className={`${errorNotice} flex flex-wrap items-center justify-between gap-4`} role="alert">
          <span>{load.message}</span>
          <button type="button" className={btnSm.ghost} onClick={retry}>
            Try again
          </button>
        </div>
      )}
      {load.state === 'ready' && blogs.length === 0 && (
        <div className={`${notice} flex flex-wrap items-center justify-between gap-4`}>
          <span>No articles yet.</span>
          <button type="button" className={btnSm.primary} onClick={onWrite}>
            Write the first one
          </button>
        </div>
      )}
      {load.state === 'ready' && blogs.length > 0 && shown.length === 0 && <p className={notice}>No articles match that search.</p>}

      {visible.length > 0 && (
        <div>
          <ul className="grid grid-cols-3 gap-5 max-[980px]:grid-cols-2 max-[640px]:grid-cols-[minmax(0,1fr)]" aria-label="Articles">
            {visible.map((b) => {
              const cover = safeImageSrc(b.cover_image_url);
              const confirm = confirming === b.blog_id;
              return (
                <li key={b.blog_id} className="flex flex-col overflow-hidden rounded-lg border border-line bg-white">
                  <span className="block aspect-[16/9] overflow-hidden border-b border-line bg-navy">
                    {cover ? (
                      <img src={cover} alt="" loading="lazy" className="block size-full object-cover" />
                    ) : (
                      <span className="flex size-full items-end p-4 text-[14.5px] font-bold text-lime" aria-hidden="true">
                        No cover image
                      </span>
                    )}
                  </span>
                  <div className="flex flex-1 flex-col gap-2.5 p-5">
                    {b.topic && (
                      <span>
                        <span className={tag}>{b.topic}</span>
                      </span>
                    )}
                    <h2 className="text-[19px] leading-[1.25] tracking-[-.01em]">{b.title}</h2>
                    <p className="text-[15px] text-slate">{b.excerpt ? clip(b.excerpt, 120) : 'No summary.'}</p>
                    <p className="mt-auto pt-1 text-[14px] break-all text-slate">/blogs/{b.slug}</p>
                    <p className="text-[14px] text-slate">
                      {b.author_name} · {formatDate(b.created_at)}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1.5" role="group" aria-label={`Actions for ${b.title}`}>
                      {confirm ? (
                        <>
                          <button type="button" className={btnSm.dangerSolid} disabled={busy === b.blog_id} onClick={() => void remove(b)}>
                            {busy === b.blog_id ? 'Deleting…' : 'Confirm delete'}
                          </button>
                          <button type="button" className={btnSm.ghost} disabled={busy === b.blog_id} onClick={() => setConfirming(null)}>
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button type="button" className={btnSm.ghost} onClick={() => onOpen(b, true)}>
                            View
                          </button>
                          <button type="button" className={btnSm.primary} onClick={() => onOpen(b, false)}>
                            Edit
                          </button>
                          <button type="button" className={btnSm.danger} onClick={() => setConfirming(b.blog_id)}>
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <Pagination page={current} pages={pages} onPage={setPage} label="Article pages" />
        </div>
      )}
    </div>
  );
}
