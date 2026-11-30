/**
 * Write or edit an article: cover image, title, rich-text body (TipTap), topic, type, summary and
 * tags. "View" opens the same screen read-only, with an Edit button. Loaded only inside the studio.
 */
import Image from '@tiptap/extension-image';
import { Placeholder } from '@tiptap/extensions';
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect, useRef, useState, type ChangeEvent, type ReactNode, type SubmitEvent } from 'react';
import { buttons } from '@/components/ui/classes';
import { cx } from '@/lib/cx';
import { ApiError, blogApi } from '../api';
import { clip, plainText, safeImageSrc } from '../format';
import { proseClass } from '../RichText';
import { TOPICS, TYPES } from '../topics';
import type { Blog, BlogInput, DocNode } from '../types';
import { btnSm, errorNotice, field, hint, input, notice } from '../ui';

interface EditorProps {
  blog: Blog | null;
  readOnly: boolean;
  /** Back to the list, with a message to show there (empty when nothing changed). */
  onDone: (message: string) => void;
  onExpired: () => void;
}

const MAX_IMAGE_MB = 15;

/** Editor typography: the published article's, with the editor's own heading levels (h1-h3). */
const editorClass = cx(
  proseClass,
  'min-h-[320px] rounded-md py-2 focus:outline-none [&_h1]:mt-11 [&_h1]:mb-3.5 [&_h1]:text-[clamp(26px,3vw,32px)] [&_h1]:leading-[1.15] [&_h1]:tracking-[-.025em] [&_h2]:text-[23px] [&_h2]:leading-[1.25] [&_h2]:tracking-[-.015em] [&_h3]:text-[19px] [&_img.ProseMirror-selectednode]:outline-3 [&_img.ProseMirror-selectednode]:outline-green [&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-left [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-[#757575] [&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]',
);

const tool =
  'inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-[5px] border-[1.5px] border-transparent bg-transparent px-2 text-[15px] leading-none font-bold text-navy hover:border-control aria-pressed:border-navy aria-pressed:bg-navy aria-pressed:text-white disabled:cursor-not-allowed disabled:opacity-45 forced-colors:aria-pressed:outline-2 forced-colors:aria-pressed:outline-[Highlight]';

function isImage(file: File): string | null {
  if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) return 'Choose a PNG, JPEG, WebP or GIF image.';
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `That image is larger than ${MAX_IMAGE_MB} MB.`;
  return null;
}

const blankDoc: DocNode = { type: 'doc', content: [] };

export default function ArticleEditor({ blog, readOnly: startReadOnly, onDone, onExpired }: EditorProps) {
  const [readOnly, setReadOnly] = useState(startReadOnly);
  const [title, setTitle] = useState(blog?.title ?? '');
  const [cover, setCover] = useState<string | null>(blog?.cover_image_url ?? null);
  const [topic, setTopic] = useState(blog?.topic ?? '');
  const [type, setType] = useState(blog?.type ?? '');
  const [excerpt, setExcerpt] = useState(blog?.excerpt ?? '');
  const [tags, setTags] = useState(() => (blog?.tags ?? []).filter((t) => t !== blog?.topic && t !== blog?.type).join(', '));
  const [dirty, setDirty] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [busy, setBusy] = useState<'' | 'cover' | 'save'>('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [dialog, setDialog] = useState<'' | 'link' | 'image'>('');
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    editable: !startReadOnly,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: 'https',
          protocols: ['mailto'],
          HTMLAttributes: { rel: 'noopener noreferrer', target: null },
        },
      }),
      Image.configure({ allowBase64: true }),
      Placeholder.configure({ placeholder: 'Write the article here.' }),
    ],
    content: blog?.content ?? blankDoc,
    editorProps: { attributes: { class: editorClass, 'aria-label': 'Article body', 'aria-multiline': 'true' } },
    onUpdate: () => setDirty(true),
  });

  useEffect(() => {
    editor?.setEditable(!readOnly);
  }, [editor, readOnly]);

  // Grow the title box with its text.
  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [title]);

  // Warn before closing the tab with unsaved work.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const change =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setDirty(true);
      setLeaving(false);
    };

  const handleFailure = (e: unknown, fallback: string) => {
    if (e instanceof ApiError && e.status === 401) {
      onExpired();
      return;
    }
    setError(e instanceof Error ? e.message : fallback);
  };

  const uploadCover = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const problem = isImage(file);
    if (problem) {
      setError(problem);
      return;
    }
    setBusy('cover');
    setError('');
    try {
      change(setCover)(await blogApi.uploadImage(file));
      setStatus('Cover image uploaded.');
    } catch (err) {
      handleFailure(err, 'The cover image could not be uploaded.');
    } finally {
      setBusy('');
    }
  };

  const save = async () => {
    if (!editor || busy) return;
    const body = editor.getJSON() as DocNode;
    const text = plainText(body).trim();
    if (!title.trim()) {
      setError('Give the article a title.');
      titleRef.current?.focus();
      return;
    }
    if (!topic) {
      setError('Choose a topic.');
      document.getElementById('art-topic')?.focus();
      return;
    }
    if (!text && !body.content?.some((n) => n.type === 'image')) {
      setError('Write something in the article before publishing.');
      editor.commands.focus();
      return;
    }
    const payload: BlogInput = {
      title: title.trim(),
      excerpt: excerpt.trim() || clip(text, 160),
      content: body,
      cover_image_url: cover,
      topic,
      type,
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    setBusy('save');
    setError('');
    try {
      const saved = blog ? await blogApi.update(blog.blog_id, payload) : await blogApi.create(payload);
      setDirty(false);
      onDone(blog ? `“${saved.title}” was updated.` : `“${saved.title}” is published.`);
    } catch (err) {
      handleFailure(err, 'The article could not be saved.');
      setBusy('');
    }
  };

  const back = () => {
    if (dirty && !leaving) {
      setLeaving(true);
      return;
    }
    onDone('');
  };

  const coverSrc = safeImageSrc(cover);

  return (
    <div className="flex flex-col gap-7">
      <h1 className="sr-only">{readOnly ? `Viewing: ${title}` : blog ? `Editing: ${blog.title}` : 'New article'}</h1>

      {/* Top bar: back, mode, save. */}
      <div className="sticky top-18 z-10 -mx-6 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-white/95 px-6 py-3 backdrop-blur-sm max-[1000px]:static">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={leaving ? btnSm.danger : btnSm.ghost} onClick={back}>
            {leaving ? 'Discard changes and go back' : 'All articles'}
          </button>
          {leaving && (
            <button type="button" className={btnSm.ghost} onClick={() => setLeaving(false)}>
              Keep editing
            </button>
          )}
          <span className="text-[15px] text-slate">{readOnly ? 'Read-only view' : blog ? 'Editing' : 'New article'}</span>
        </div>
        {readOnly ? (
          <button
            type="button"
            className={btnSm.primary}
            onClick={() => {
              setReadOnly(false);
              setStatus('Editing is on.');
            }}
          >
            Edit this article
          </button>
        ) : (
          <button type="button" className={cx(buttons.lime, 'px-5 py-2.5')} onClick={() => void save()} disabled={busy !== ''}>
            {busy === 'save' ? (blog ? 'Updating…' : 'Publishing…') : blog ? 'Update' : 'Publish'}
          </button>
        )}
      </div>

      <p className="sr-only" role="status">
        {status}
      </p>
      {error && (
        <p className={errorNotice} role="alert">
          {error}
        </p>
      )}

      <div className="grid grid-cols-[260px_minmax(0,1fr)] items-start gap-x-12 gap-y-8 max-[900px]:grid-cols-[minmax(0,1fr)]">
        {/* Article details. */}
        <aside className="flex flex-col gap-5 rounded-lg border border-line bg-mist p-5 min-[901px]:sticky min-[901px]:top-36" aria-label="Article details">
          <label className={field}>
            Topic
            <select className={input} id="art-topic" value={topic} disabled={readOnly} onChange={(e) => change(setTopic)(e.target.value)} required>
              <option value="">Choose a topic</option>
              {[...new Set([...TOPICS, ...(topic ? [topic] : [])])].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className={field}>
            Type
            <select className={input} value={type} disabled={readOnly} onChange={(e) => change(setType)(e.target.value)}>
              <option value="">None</option>
              {[...new Set([...TYPES, ...(type ? [type] : [])])].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className={field}>
            Summary
            <span className={hint}>Shown on the blog and in search results. Left empty, the first lines of the article are used.</span>
            <textarea
              className={`${input} min-h-[120px] resize-y`}
              maxLength={600}
              value={excerpt}
              readOnly={readOnly}
              onChange={(e) => change(setExcerpt)(e.target.value)}
            />
          </label>
          <label className={field}>
            Tags
            <span className={hint}>Separate with commas.</span>
            <input className={input} type="text" maxLength={400} value={tags} readOnly={readOnly} onChange={(e) => change(setTags)(e.target.value)} />
          </label>
        </aside>

        <div className="flex min-w-0 flex-col gap-6">
          {/* Cover image. */}
          <input
            ref={coverInput}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => void uploadCover(e)}
            tabIndex={-1}
            aria-hidden="true"
          />
          {coverSrc ? (
            <figure className="flex flex-col gap-3">
              <img src={coverSrc} alt="Article cover" className="block max-h-[420px] w-full rounded-lg border border-line object-cover" />
              {!readOnly && (
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={btnSm.ghost} disabled={busy === 'cover'} onClick={() => coverInput.current?.click()}>
                    {busy === 'cover' ? 'Uploading…' : 'Change cover image'}
                  </button>
                  <button type="button" className={btnSm.danger} onClick={() => change(setCover)(null)}>
                    Remove cover image
                  </button>
                </div>
              )}
            </figure>
          ) : (
            !readOnly && (
              <div className="flex flex-col items-start gap-3 rounded-lg border-[1.5px] border-dashed border-control bg-mist p-6">
                <p className="text-[16px] text-slate">A cover image shows on the blog and at the top of the article. Optional.</p>
                <button type="button" className={btnSm.ghost} disabled={busy === 'cover'} onClick={() => coverInput.current?.click()}>
                  {busy === 'cover' ? 'Uploading…' : 'Upload a cover image'}
                </button>
              </div>
            )
          )}

          <textarea
            ref={titleRef}
            className="w-full resize-none overflow-hidden border-0 border-b border-line bg-transparent pb-3 text-[clamp(32px,4.4vw,48px)] leading-[1.08] font-bold tracking-[-.03em] text-navy placeholder:text-[#8a96a1] read-only:border-transparent focus:border-green focus:outline-none"
            rows={1}
            placeholder="Title"
            aria-label="Title"
            maxLength={300}
            value={title}
            readOnly={readOnly}
            onChange={(e) => change(setTitle)(e.target.value)}
          />

          {editor && !readOnly && <Toolbar editor={editor} onLink={() => setDialog('link')} onImage={() => setDialog('image')} />}
          {editor ? (
            <EditorContent editor={editor} />
          ) : (
            <p className={notice} role="status">
              Loading the editor…
            </p>
          )}
        </div>
      </div>

      {editor && (
        <>
          <LinkDialog open={dialog === 'link'} editor={editor} onClose={() => setDialog('')} />
          <ImageDialog
            open={dialog === 'image'}
            onClose={() => setDialog('')}
            onInsert={async (file, alt) => {
              const url = await blogApi.uploadImage(file);
              editor.chain().focus().setImage({ src: url, alt }).run();
              setStatus('Image added to the article.');
            }}
            onFailure={(e) => {
              if (e instanceof ApiError && e.status === 401) onExpired();
            }}
          />
        </>
      )}
    </div>
  );
}

// ---- Toolbar ------------------------------------------------------------------

interface ToolButtonProps {
  label: string;
  on?: boolean;
  disabled?: boolean;
  run: () => void;
  children: ReactNode;
}

/** A toolbar button. Keeps the editor's selection: it acts on mouse down without taking focus. */
function ToolButton({ label, on, disabled, run, children }: ToolButtonProps) {
  return (
    <button
      type="button"
      className={tool}
      aria-label={label}
      title={label}
      aria-pressed={on}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={run}
    >
      {children}
    </button>
  );
}

function Toolbar({ editor, onLink, onImage }: { editor: Editor; onLink: () => void; onImage: () => void }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: e.isActive('heading', { level: 1 }) ? 'h1' : e.isActive('heading', { level: 2 }) ? 'h2' : e.isActive('heading', { level: 3 }) ? 'h3' : 'p',
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      bullet: e.isActive('bulletList'),
      ordered: e.isActive('orderedList'),
      quote: e.isActive('blockquote'),
      code: e.isActive('codeBlock'),
      link: e.isActive('link'),
      undo: e.can().undo(),
      redo: e.can().redo(),
    }),
  });
  const chain = () => editor.chain().focus();
  const sep = <span className="mx-1 h-6 w-px bg-line" aria-hidden="true" />;

  return (
    <div
      className="sticky top-[132px] z-[5] flex flex-wrap items-center gap-1 rounded-lg border border-line bg-white p-1.5 max-[1000px]:top-0"
      role="toolbar"
      aria-label="Formatting"
    >
      <label className="sr-only" htmlFor="art-block">
        Text style
      </label>
      <select
        id="art-block"
        className="h-9 rounded-[5px] border-[1.5px] border-control bg-white px-2 text-[15px] text-ink"
        value={s.block}
        onChange={(e) => {
          const v = e.target.value;
          if (v === 'p') chain().setParagraph().run();
          else
            chain()
              .setHeading({ level: Number(v.slice(1)) as 1 | 2 | 3 })
              .run();
        }}
      >
        <option value="p">Paragraph</option>
        <option value="h1">Heading</option>
        <option value="h2">Subheading</option>
        <option value="h3">Small heading</option>
      </select>
      {sep}
      <ToolButton label="Bold" on={s.bold} run={() => chain().toggleBold().run()}>
        B
      </ToolButton>
      <ToolButton label="Italic" on={s.italic} run={() => chain().toggleItalic().run()}>
        <span className="font-normal italic">I</span>
      </ToolButton>
      {sep}
      <ToolButton label="Bulleted list" on={s.bullet} run={() => chain().toggleBulletList().run()}>
        Bulleted list
      </ToolButton>
      <ToolButton label="Numbered list" on={s.ordered} run={() => chain().toggleOrderedList().run()}>
        Numbered list
      </ToolButton>
      <ToolButton label="Quote" on={s.quote} run={() => chain().toggleBlockquote().run()}>
        “ ”
      </ToolButton>
      <ToolButton label="Code block" on={s.code} run={() => chain().toggleCodeBlock().run()}>
        {'{ }'}
      </ToolButton>
      <ToolButton label="Divider" run={() => chain().setHorizontalRule().run()}>
        —
      </ToolButton>
      {sep}
      <ToolButton label={s.link ? 'Edit link' : 'Add link'} on={s.link} run={onLink}>
        Link
      </ToolButton>
      <ToolButton label="Add image" run={onImage}>
        Image
      </ToolButton>
      {sep}
      <ToolButton label="Undo" disabled={!s.undo} run={() => chain().undo().run()}>
        Undo
      </ToolButton>
      <ToolButton label="Redo" disabled={!s.redo} run={() => chain().redo().run()}>
        Redo
      </ToolButton>
    </div>
  );
}

// ---- Dialogs ------------------------------------------------------------------

function useModal(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return ref;
}

const dialogClass = 'm-auto w-[calc(100%-32px)] max-w-[520px] rounded-lg border border-line bg-white p-6 text-ink backdrop:bg-[rgba(8,16,26,.6)]';

function LinkDialog({ open, editor, onClose }: { open: boolean; editor: Editor; onClose: () => void }) {
  const ref = useModal(open);
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [wasOpen, setWasOpen] = useState(false);
  const existing = editor.isActive('link');

  // Fill the fields from the selection each time the dialog opens.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      const { from, to } = editor.state.selection;
      setText(editor.state.doc.textBetween(from, to, ' '));
      setUrl((editor.getAttributes('link').href as string | undefined) ?? '');
      setError('');
    }
  }

  const apply = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    let href = url.trim();
    if (!href) {
      setError('Enter the address to link to.');
      return;
    }
    if (!/^(https?:\/\/|mailto:|\/)/i.test(href)) href = `https://${href}`;
    if (!/^(https?:\/\/[^\s]+|mailto:[^\s]+|\/[^\s]*)$/i.test(href)) {
      setError('That does not look like a web address.');
      return;
    }
    const label = text.trim() || href;
    const { from, to } = editor.state.selection;
    const selected = editor.state.doc.textBetween(from, to, ' ');
    const chain = editor.chain().focus().extendMarkRange('link');
    if (selected === label) chain.setLink({ href }).run();
    else chain.insertContent({ type: 'text', text: label, marks: [{ type: 'link', attrs: { href } }] }).run();
    onClose();
  };

  return (
    <dialog ref={ref} className={dialogClass} aria-labelledby="link-title" onClose={onClose}>
      <form className="flex flex-col gap-4" onSubmit={apply} noValidate>
        <h2 id="link-title" className="text-[22px] tracking-[-.015em]">
          {existing ? 'Edit link' : 'Add link'}
        </h2>
        {error && (
          <p className={errorNotice} role="alert">
            {error}
          </p>
        )}
        <label className={field}>
          Text
          <input className={input} type="text" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <label className={field}>
          Address
          <input className={input} type="url" inputMode="url" placeholder="https://" value={url} onChange={(e) => setUrl(e.target.value)} />
        </label>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button type="submit" className={btnSm.primary}>
            Apply
          </button>
          <button type="button" className={btnSm.ghost} onClick={onClose}>
            Cancel
          </button>
          {existing && (
            <button
              type="button"
              className={cx(btnSm.danger, 'ml-auto')}
              onClick={() => {
                editor.chain().focus().extendMarkRange('link').unsetLink().run();
                onClose();
              }}
            >
              Remove link
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
}

interface ImageDialogProps {
  open: boolean;
  onClose: () => void;
  onInsert: (file: File, alt: string) => Promise<void>;
  onFailure: (e: unknown) => void;
}

function ImageDialog({ open, onClose, onInsert, onFailure }: ImageDialogProps) {
  const ref = useModal(open);
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [wasOpen, setWasOpen] = useState(false);

  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setFile(null);
      setAlt('');
      setError('');
      setBusy(false);
    }
  }

  const submit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) {
      setError('Choose an image.');
      return;
    }
    const problem = isImage(file);
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    try {
      await onInsert(file, alt.trim());
      onClose();
    } catch (err) {
      setBusy(false);
      setError(err instanceof Error ? err.message : 'The image could not be uploaded.');
      onFailure(err);
    }
  };

  return (
    <dialog ref={ref} className={dialogClass} aria-labelledby="image-title" onClose={onClose}>
      <form className="flex flex-col gap-4" onSubmit={(e) => void submit(e)} noValidate>
        <h2 id="image-title" className="text-[22px] tracking-[-.015em]">
          Add an image
        </h2>
        {error && (
          <p className={errorNotice} role="alert">
            {error}
          </p>
        )}
        <label className={field}>
          Image
          <span className={hint}>PNG, JPEG, WebP or GIF, up to {MAX_IMAGE_MB} MB.</span>
          <input
            className="text-[15.5px] font-normal"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
        <label className={field}>
          Description
          <span className={hint}>What the image shows, for readers who cannot see it. Leave empty if it is decorative.</span>
          <input className={input} type="text" maxLength={300} value={alt} onChange={(e) => setAlt(e.target.value)} />
        </label>
        <div className="flex flex-wrap gap-2 pt-1">
          <button type="submit" className={btnSm.primary} disabled={busy}>
            {busy ? 'Uploading…' : 'Insert image'}
          </button>
          <button type="button" className={btnSm.ghost} onClick={onClose} disabled={busy}>
            Cancel
          </button>
        </div>
      </form>
    </dialog>
  );
}
