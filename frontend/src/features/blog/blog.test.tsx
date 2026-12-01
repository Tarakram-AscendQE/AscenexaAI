import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import BlogArticlePage from '@/pages/BlogArticlePage';
import BlogsPage from '@/pages/BlogsPage';
import { ApiError, authApi, blogApi } from './api';
import { readSession, saveSession } from './session';
import { Studio } from './studio/Studio';
import { fakeApi, makeBlog } from './testApi';

afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

const at = (path: string, element: React.ReactNode, route = '*') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={route} element={element} />
      </Routes>
    </MemoryRouter>,
  );

/** Card titles in the article grid (the page also has a closing heading). */
const cardTitles = () => within(document.getElementById('articles')!).queryAllByRole('heading', { level: 2 });

describe('blog list', () => {
  it('lists articles, filters by topic and searches, with pages of six (two rows of three)', async () => {
    const user = userEvent.setup();
    fakeApi([
      ...Array.from({ length: 10 }, (_, i) => makeBlog({ blog_id: i + 1 })),
      makeBlog({ blog_id: 11, title: 'Agents in production', topic: 'Agentic workflows' }),
    ]);
    at('/blogs', <BlogsPage />);
    expect(await screen.findByRole('heading', { name: 'Article 1' })).toBeInTheDocument();
    expect(cardTitles()).toHaveLength(6);
    await user.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(cardTitles()).toHaveLength(5);

    await user.click(screen.getByRole('button', { name: 'Agentic workflows' }));
    expect(cardTitles().map((h) => h.textContent)).toEqual(['Agents in production']);
    await user.click(screen.getByRole('button', { name: 'All' }));
    await user.type(screen.getByLabelText('Search articles'), 'nothing matches this');
    expect(screen.getByText('No articles match that search.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show all articles' }));
    expect(cardTitles()).toHaveLength(6);
  });

  it('explains a failure and retries', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('offline'))),
    );
    at('/blogs', <BlogsPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the blog service.');
    fakeApi([]);
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('The first articles are on their way. Check back soon.')).toBeInTheDocument();
  });
});

describe('article page', () => {
  it('shows the article with related reading and names the page', async () => {
    fakeApi([makeBlog({ blog_id: 1, tags: ['AI-DLC', 'pilots'] }), makeBlog({ blog_id: 2 }), makeBlog({ blog_id: 3, topic: 'Other' })]);
    at('/blogs/article-1', <BlogArticlePage />, '/blogs/:slug');
    expect(await screen.findByRole('heading', { level: 1, name: 'Article 1' })).toBeInTheDocument();
    expect(screen.getByText('Body of article 1')).toBeInTheDocument();
    expect(screen.getByText('pilots')).toBeInTheDocument();
    expect(document.title).toBe('Article 1 | AscenexaAI');
    const related = await screen.findByRole('heading', { name: 'Keep reading' });
    const section = related.closest('section')!;
    expect(
      within(section)
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(['Article 2', 'Article 3']);
  });

  it('says when an article does not exist', async () => {
    fakeApi([]);
    at('/blogs/missing', <BlogArticlePage />, '/blogs/:slug');
    expect(await screen.findByRole('heading', { level: 1, name: 'This article is not here.' })).toBeInTheDocument();
  });
});

describe('studio', () => {
  it('signs in, lists articles, and deletes one after confirmation', async () => {
    const user = userEvent.setup();
    const api = fakeApi([makeBlog({ blog_id: 1 }), makeBlog({ blog_id: 2 })]);
    at('/studio', <Studio />);
    await user.type(await screen.findByLabelText('Username'), 'editor');
    await user.type(screen.getByLabelText('Password', { selector: 'input' }), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('That username and password do not match.');

    await user.clear(screen.getByLabelText('Password', { selector: 'input' }));
    await user.type(screen.getByLabelText('Password', { selector: 'input' }), 'right');
    await user.click(screen.getByRole('button', { name: 'Show' }));
    expect(screen.getByLabelText('Password', { selector: 'input' })).toHaveAttribute('type', 'text');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Articles' })).toBeInTheDocument();
    expect(readSession()?.token).toBe('tok');

    const card = (await screen.findByRole('heading', { name: 'Article 1' })).closest('li')!;
    await user.click(within(card).getByRole('button', { name: 'Delete' }));
    await user.click(within(card).getByRole('button', { name: 'Cancel' }));
    await user.click(within(card).getByRole('button', { name: 'Delete' }));
    await user.click(within(card).getByRole('button', { name: 'Confirm delete' }));
    expect(await screen.findByText('“Article 1” was deleted.')).toBeInTheDocument();
    expect(api.calls.find((c) => c.method === 'DELETE')?.auth).toBe('Bearer tok');
    expect(screen.queryByRole('heading', { name: 'Article 1' })).toBeNull();

    await user.type(screen.getByLabelText('Search articles'), 'zzz');
    expect(screen.getByText('No articles match that search.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByText('You have signed out.')).toBeInTheDocument();
    expect(readSession()).toBeNull();
  });

  it('opens an article read-only, edits it only after Edit, and returns to the list', async () => {
    const user = userEvent.setup();
    const api = fakeApi([makeBlog({ blog_id: 1 }), makeBlog({ blog_id: 2 })]);
    saveSession({ id: 1, username: 'editor', displayName: 'Editor', token: 'tok' });
    at('/studio', <Studio />);

    // Read-only: no toolbar, the title cannot be typed in, Edit is offered.
    await user.click(await screen.findByRole('button', { name: 'Article 1' }));
    expect(await screen.findByLabelText('Title')).toHaveAttribute('readonly');
    expect(screen.queryByRole('toolbar')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Update' })).toBeNull();

    // Back without editing: straight to the list, nothing saved, no unsaved-changes prompt.
    await user.click(screen.getByRole('button', { name: 'All articles' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Articles' })).toBeInTheDocument();
    expect(api.calls.filter((c) => c.method === 'PUT')).toHaveLength(0);

    // Open again, switch to editing, change the title, save.
    await user.click(await screen.findByRole('button', { name: 'Article 1' }));
    await user.click(await screen.findByRole('button', { name: 'Edit article' }));
    expect(await screen.findByRole('toolbar', { name: 'Formatting' })).toBeInTheDocument();
    expect(screen.getByText('Body of article 1')).toBeInTheDocument();
    await user.clear(screen.getByLabelText('Title'));
    await user.type(screen.getByLabelText('Title'), 'Article 1, revised');
    await user.click(screen.getByRole('button', { name: 'Update' }));

    expect(await screen.findByText('“Article 1, revised” was updated.')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Article 1, revised' })).toBeInTheDocument();
    const put = api.calls.find((c) => c.method === 'PUT')!;
    expect(put.url).toBe('/api/blogs/1');
    expect((put.body as { content: { type: string } }).content.type).toBe('doc');
  });

  it('opens straight into editing from a card’s Edit action', async () => {
    const user = userEvent.setup();
    fakeApi([makeBlog({ blog_id: 1 })]);
    saveSession({ id: 1, username: 'editor', displayName: 'Editor', token: 'tok' });
    at('/studio', <Studio />);
    const card = (await screen.findByRole('button', { name: 'Article 1' })).closest('li')!;
    await user.click(within(card).getByRole('button', { name: 'Edit' }));
    expect(await screen.findByRole('toolbar', { name: 'Formatting' })).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).not.toHaveAttribute('readonly');
  });

  it('returns to sign-in when the session has expired', async () => {
    const user = userEvent.setup();
    fakeApi([makeBlog({ blog_id: 1 })]);
    saveSession({ id: 1, username: 'editor', displayName: 'Editor', token: 'stale' });
    at('/studio', <Studio />);
    const card = (await screen.findByRole('heading', { name: 'Article 1' })).closest('li')!;
    await user.click(within(card).getByRole('button', { name: 'Delete' }));
    await user.click(within(card).getByRole('button', { name: 'Confirm delete' }));
    expect(await screen.findByText('Your session has expired. Please sign in again.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sign in to the studio' })).toBeInTheDocument();
  });

  it('asks for both fields before calling the API', async () => {
    const user = userEvent.setup();
    const api = fakeApi([]);
    at('/studio', <Studio />);
    await user.click(await screen.findByRole('button', { name: 'Sign in' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter both your username and password.');
    expect(api.calls).toHaveLength(0);
  });
});

describe('api client', () => {
  it('sends JSON with the sign-in token and reports API errors', async () => {
    const api = fakeApi([makeBlog()]);
    expect(await blogApi.get('nope')).toBeNull();
    await expect(blogApi.remove(1)).rejects.toMatchObject({ status: 401 });
    saveSession(await authApi.login(' editor ', 'right'));
    await blogApi.remove(1);
    expect(api.calls.at(-1)).toMatchObject({ method: 'DELETE', url: '/api/blogs/1', auth: 'Bearer tok' });
    const created = await blogApi.create({ title: 't', excerpt: '', content: { type: 'doc' }, cover_image_url: null, topic: '', type: '' });
    expect(created.title).toBe('t');
    expect(api.calls.at(-1)).toMatchObject({ method: 'POST', url: '/api/blogs', auth: 'Bearer tok' });
    await expect(blogApi.update(999, { title: 'x' })).rejects.toBeInstanceOf(ApiError);
  });

  it('treats a non-JSON answer as the service being unreachable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response('<html>', { status: 404, headers: { 'Content-Type': 'text/html' } }))),
    );
    await expect(blogApi.list()).rejects.toThrow('Could not reach the blog service.');
  });
});

describe('studio list paging', () => {
  it('shows six articles per page and moves between pages', async () => {
    const user = userEvent.setup();
    fakeApi(Array.from({ length: 8 }, (_, i) => makeBlog({ blog_id: i + 1 })));
    saveSession({ id: 1, username: 'editor', displayName: 'Editor', token: 'tok' });
    at('/studio', <Studio />);
    const list = await screen.findByRole('list', { name: 'Articles' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(6);
    await user.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(within(screen.getByRole('list', { name: 'Articles' })).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
  });
});
