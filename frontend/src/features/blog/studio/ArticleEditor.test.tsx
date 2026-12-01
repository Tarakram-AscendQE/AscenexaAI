import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { saveSession } from '../session';
import { fakeApi, makeBlog } from '../testApi';
import ArticleEditor from './ArticleEditor';

afterEach(() => vi.unstubAllGlobals());

const PNG = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], 'cover.png', { type: 'image/png' });

function open(blog: ReturnType<typeof makeBlog> | null, readOnly = false) {
  const onDone = vi.fn();
  const onExpired = vi.fn();
  const onSignOut = vi.fn();
  saveSession({ id: 1, username: 'editor', displayName: 'Editor', token: 'tok' });
  render(
    <MemoryRouter>
      <ArticleEditor blog={blog} readOnly={readOnly} onDone={onDone} onExpired={onExpired} onSignOut={onSignOut} />
    </MemoryRouter>,
  );
  return { onDone, onExpired, onSignOut };
}

describe('article editor', () => {
  it('checks the title and body before publishing a new article; the topic is optional', async () => {
    const user = userEvent.setup();
    const api = fakeApi([]);
    open(null);
    await screen.findByRole('toolbar', { name: 'Formatting' });
    await user.click(screen.getByRole('button', { name: 'Publish' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Give the article a title.');
    await user.type(screen.getByLabelText('Title'), 'A new article');
    expect(screen.getByLabelText(/^Topic/)).toHaveValue('');
    await user.click(screen.getByRole('button', { name: 'Publish' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Write something in the article before publishing.');
    expect(api.calls.filter((c) => c.method === 'POST')).toHaveLength(0);
  });

  it('uploads a cover, updates an article and reports back', async () => {
    const user = userEvent.setup();
    const api = fakeApi([makeBlog({ blog_id: 4, tags: ['AI-DLC', 'Field note', 'pilots'] })]);
    const { onDone } = open(api.blogs[0]!);
    await screen.findByRole('toolbar', { name: 'Formatting' });
    expect(screen.getByLabelText(/^Topic/)).toHaveValue('AI-DLC');
    expect(screen.queryByLabelText(/^Tags/)).toBeNull();

    await user.upload(document.querySelector<HTMLInputElement>('input[type="file"]')!, PNG);
    expect(await screen.findByRole('img', { name: 'Article cover' })).toHaveAttribute('src', '/uploads/blogs/blog_1_x.png');
    await user.clear(screen.getByLabelText('Title'));
    await user.type(screen.getByLabelText('Title'), 'Renamed');
    await user.selectOptions(screen.getByLabelText(/^Topic/), 'Agentic workflows');
    await user.click(screen.getByRole('button', { name: 'Update' }));

    await waitFor(() => expect(onDone).toHaveBeenCalledWith('“Renamed” was updated.'));
    const put = api.calls.find((c) => c.method === 'PUT')!;
    expect(put.url).toBe('/api/blogs/4');
    expect(put.body).toMatchObject({
      title: 'Renamed',
      topic: 'Agentic workflows',
      excerpt: 'Body of article 4',
      cover_image_url: '/uploads/blogs/blog_1_x.png',
    });
    // Type and tags are not edited here, so they are not sent: the article keeps its own.
    expect(put.body).not.toHaveProperty('type');
    expect(put.body).not.toHaveProperty('tags');
    expect((put.body as { content: { type: string } }).content.type).toBe('doc');
  });

  it('opens read-only, then switches to editing', async () => {
    const user = userEvent.setup();
    fakeApi([]);
    open(makeBlog(), true);
    expect(await screen.findByLabelText('Title')).toHaveAttribute('readonly');
    expect(screen.queryByRole('toolbar')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Edit article' }));
    expect(screen.getByLabelText('Title')).not.toHaveAttribute('readonly');
    expect(await screen.findByRole('toolbar', { name: 'Formatting' })).toBeInTheDocument();
  });

  it('asks before discarding unsaved changes', async () => {
    const user = userEvent.setup();
    fakeApi([]);
    const { onDone } = open(makeBlog());
    await user.type(await screen.findByLabelText('Title'), '!');
    await user.click(screen.getByRole('button', { name: 'All articles' }));
    expect(onDone).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Keep editing' }));
    await user.click(screen.getByRole('button', { name: 'All articles' }));
    await user.click(screen.getByRole('button', { name: 'Discard and go back' }));
    expect(onDone).toHaveBeenCalledWith('');
  });

  it('formats text, adds links and images through dialogs', async () => {
    const user = userEvent.setup();
    const api = fakeApi([]);
    open(makeBlog());
    await screen.findByRole('toolbar', { name: 'Formatting' });
    for (const name of ['Bold', 'Italic', 'Bulleted list', 'Numbered list', 'Quote', 'Code block', 'Divider'])
      await user.click(screen.getByRole('button', { name }));
    await user.selectOptions(screen.getByLabelText('Text style'), 'h2');
    await user.selectOptions(screen.getByLabelText('Text style'), 'p');

    await user.click(screen.getByRole('button', { name: 'Add link' }));
    const linkDialog = screen.getByRole('dialog', { name: 'Add link', hidden: true });
    await user.click(screen.getByRole('button', { name: 'Apply', hidden: true }));
    expect(linkDialog).toHaveTextContent('Enter the address to link to.');
    await user.type(screen.getByLabelText('Text', { selector: 'input' }), 'our site');
    await user.type(screen.getByLabelText('Address'), 'example.com');
    await user.click(screen.getByRole('button', { name: 'Apply', hidden: true }));
    expect(linkDialog).not.toHaveAttribute('open');

    await user.click(screen.getByRole('button', { name: 'Add image' }));
    await user.click(screen.getByRole('button', { name: 'Insert image', hidden: true }));
    expect(screen.getByRole('dialog', { name: 'Add an image', hidden: true })).toHaveTextContent('Choose an image.');
    await user.upload(screen.getByLabelText(/^Image/), PNG);
    await user.type(screen.getByLabelText(/^Description/), 'A chart');
    await user.click(screen.getByRole('button', { name: 'Insert image', hidden: true }));
    await waitFor(() => expect(api.calls.filter((c) => c.url === '/api/upload')).toHaveLength(1));
  });

  it('returns to sign-in when an upload finds the session expired', async () => {
    const user = userEvent.setup();
    fakeApi([]);
    const { onExpired } = open(makeBlog());
    sessionStorage.clear();
    await user.upload(document.querySelector<HTMLInputElement>('input[type="file"]')!, PNG);
    await waitFor(() => expect(onExpired).toHaveBeenCalled());
  });

  it('signs out from the bar', async () => {
    const user = userEvent.setup();
    fakeApi([]);
    const { onSignOut } = open(makeBlog());
    await user.click(await screen.findByRole('button', { name: 'Sign out' }));
    expect(onSignOut).toHaveBeenCalled();
  });

  it('takes a cover image dropped on the drop zone', async () => {
    fakeApi([]);
    open(null);
    const zone = await screen.findByRole('button', { name: /Add a cover image/ });
    const dataTransfer = { files: [PNG] };
    fireEvent.dragOver(zone, { dataTransfer });
    fireEvent.drop(zone, { dataTransfer });
    expect(await screen.findByRole('img', { name: 'Article cover' })).toHaveAttribute('src', '/uploads/blogs/blog_1_x.png');
  });
});
