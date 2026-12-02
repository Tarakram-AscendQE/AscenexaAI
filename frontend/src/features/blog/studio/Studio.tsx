/**
 * The blog studio: sign in, then list, write, edit and delete articles. Lives at /blogs/login, which is
 * not linked from the site and is kept out of search results. Every change is checked by the API.
 */
import { lazy, Suspense, useState } from 'react';
import { LoadingBlock, LoadingScreen } from '@/components/shared/loader/LoadingScreen';
import { useHydrated } from '@/lib/useHydrated';
import { clearSession, readSession, saveSession } from '../session';
import type { Blog, StudioSession } from '../types';
import { studioBody } from './bar';
import { StudioBar } from './StudioBar';
import { StudioDashboard } from './StudioDashboard';
import { StudioLogin } from './StudioLogin';

// The rich-text editor is the heaviest part of the studio; load it when it is first opened.
const ArticleEditor = lazy(() => import('./ArticleEditor'));

type View = { name: 'list' } | { name: 'editor'; blog: Blog | null; readOnly: boolean };

/** The studio bar and the loader, while a part of the studio loads. */
function Loading({ text }: { text: string }) {
  return (
    <>
      <StudioBar />
      <div className={studioBody}>
        <LoadingBlock text={text} />
      </div>
    </>
  );
}

export function Studio() {
  const hydrated = useHydrated();
  // undefined: use what is stored; null: signed out in this tab.
  const [override, setOverride] = useState<StudioSession | null | undefined>(undefined);
  const [view, setView] = useState<View>({ name: 'list' });
  const [flash, setFlash] = useState('');

  if (!hydrated) return <LoadingScreen text="Opening the studio…" />;

  const session = override === undefined ? readSession() : override;

  const signOut = (message = '') => {
    clearSession();
    setOverride(null);
    setView({ name: 'list' });
    setFlash(message);
  };

  if (!session) {
    return (
      <StudioLogin
        message={flash}
        onSignedIn={(s) => {
          saveSession(s);
          setOverride(s);
          setFlash('');
        }}
      />
    );
  }

  const expired = () => signOut('Your session has expired. Please sign in again.');

  if (view.name === 'editor') {
    return (
      <Suspense fallback={<Loading text="Opening the editor…" />}>
        <ArticleEditor
          key={view.blog?.blog_id ?? 'new'}
          blog={view.blog}
          readOnly={view.readOnly}
          onDone={(message) => {
            setFlash(message);
            setView({ name: 'list' });
          }}
          onExpired={expired}
          onSignOut={() => signOut('You have signed out.')}
        />
      </Suspense>
    );
  }

  return (
    <StudioDashboard
      session={session}
      flash={flash}
      onWrite={() => {
        setFlash('');
        setView({ name: 'editor', blog: null, readOnly: false });
      }}
      onOpen={(blog, readOnly) => {
        setFlash('');
        setView({ name: 'editor', blog, readOnly });
      }}
      onSignOut={() => signOut('You have signed out.')}
      onExpired={expired}
    />
  );
}
