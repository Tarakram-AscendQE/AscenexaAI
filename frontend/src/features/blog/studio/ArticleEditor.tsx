/**
 * Write or edit an article: cover image, title, rich-text body (TipTap) and an optional topic.
 * The summary shown on the blog is taken from the article's opening lines. "View" opens the same
 * screen read-only, with an Edit button. Loaded only inside the studio.
 */
import Image from '@tiptap/extension-image';
import { Placeholder } from '@tiptap/extensions';
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect, useRef, useState, type DragEvent, type ReactNode, type SubmitEvent } from 'react';
import { LoadingBlock } from '@/components/shared/loader/LoadingScreen';
import { useMinimumTime } from '@/components/shared/loader/minimumTime';
import { cx } from '@/lib/cx';
import { ApiError, blogApi } from '../api';
import { clip, plainText, safeImageSrc } from '../format';
import { proseBody } from '../RichText';
import { TOPICS } from '../topics';
import type { Blog, DocNode } from '../types';
import { btnSm, errorNotice, field, hint, input } from '../ui';
import { ArrowLeftIcon, BoldIcon, CodeIcon, DividerIcon, ImagePlusIcon, ItalicIcon, LinkIcon, ListIcon, ListOrderedIcon, QuoteIcon } from './icons';
import { barButton, barLink, studioBody } from './bar';
import { StudioBar } from './StudioBar';

interface EditorProps {
  blog: Blog | null;
  readOnly: boolean;
  /** When the editor was asked for (performance.now()): its loader shows for at least one full draw from then. */
  openedAt?: number;
  /** Back to the list, with a message to show there (empty when nothing changed). */
  onDone: (message: string) => void;
  onExpired: () => void;
  onSignOut: () => void;
}

const MAX_IMAGE_MB = 15;

/** Editor typography: the published article's, with the editor's own heading levels (h1-h3). */
const editorClass = cx(
  proseBody,
  // The published h2, h3 and h4 sizes, on the editor's own h1, h2 and h3.
  '[&_h1]:mt-11 [&_h1]:mb-3.5 [&_h1]:text-[clamp(26px,3vw,32px)] [&_h1]:leading-[1.15] [&_h1]:tracking-[-.025em] [&_h2]:mt-9 [&_h2]:mb-3 [&_h2]:text-[23px] [&_h2]:leading-[1.25] [&_h2]:tracking-[-.015em] [&_h3]:mt-7 [&_h3]:mb-2.5 [&_h3]:text-[19px]',
  'min-h-[360px] py-1 focus:outline-none [&_img.ProseMirror-selectednode]:outline-3 [&_img.ProseMirror-selectednode]:outline-green [&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-left [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-slate [&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]',
);

const tool =
  'inline-flex size-9 flex-none cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-navy hover:bg-wash aria-pressed:bg-navy aria-pressed:text-white disabled:cursor-not-allowed disabled:opacity-45 forced-colors:aria-pressed:outline-2 forced-colors:aria-pressed:outline-[Highlight]';

function isImage(file: File): string | null {
  if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) return 'Choose a PNG, JPEG, WebP or GIF image.';
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `That image is larger than ${MAX_IMAGE_MB} MB.`;
  return null;
}

/** A new article: one empty paragraph, so the cursor and the placeholder have a line to sit on. */
const blankDoc: DocNode = { type: 'doc', content: [{ type: 'paragraph' }] };

export default function ArticleEditor({ blog, readOnly: startReadOnly, openedAt = 0, onDone, onExpired, onSignOut }: EditorProps) {
  const [readOnly, setReadOnly] = useState(startReadOnly);
  const [title, setTitle] = useState(blog?.title ?? '');
  const [cover, setCover] = useState<string | null>(blog?.cover_image_url ?? null);
  const [topic, setTopic] = useState(blog?.topic ?? '');
  const [dirty, setDirty] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [busy, setBusy] = useState<'' | 'cover' | 'save'>('');
  const [dragging, setDragging] = useState(false);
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
      Placeholder.configure({ placeholder: 'Write your article…' }),
    ],
    content: blog?.content.content?.length ? blog.content : blankDoc,
    editorProps: { attributes: { class: editorClass, 'aria-label': 'Article body', 'aria-multiline': 'true' } },
    onUpdate: () => setDirty(true),
  });
  // The body and toolbar appear once the editor exists and its loader has shown long enough.
  const settled = useMinimumTime(openedAt);
  const ready = settled ? editor : null;

  // Switching between read-only and editing is not a change to the article (no update event).
  useEffect(() => {
    editor?.setEditable(!readOnly, false);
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

  const uploadCover = async (file: File | undefined) => {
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

  const dropCover = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    setDragging(false);
    if (!readOnly && busy === '') void uploadCover(e.dataTransfer.files[0]);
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
    if (!text && !body.content?.some((n) => n.type === 'image')) {
      setError('Write something in the article before publishing.');
      editor.commands.focus();
      return;
    }
    // Type and tags are not edited here: left out, an existing article keeps its own.
    const fields = { title: title.trim(), excerpt: clip(text, 160), content: body, cover_image_url: cover, topic };
    setBusy('save');
    setError('');
    try {
      const saved = blog ? await blogApi.update(blog.blog_id, fields) : await blogApi.create({ ...fields, type: '' });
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
  const topics = [...new Set([...TOPICS, ...(topic ? [topic] : [])])];

  return (
    <>
      <StudioBar
        actions={
          <>
            {readOnly ? (
              <button
                type="button"
                className={barButton.primary}
                onClick={() => {
                  setReadOnly(false);
                  setStatus('Editing is on.');
                }}
              >
                Edit article
              </button>
            ) : (
              <button type="button" className={barButton.primary} onClick={() => void save()} disabled={busy !== ''}>
                {busy === 'save' ? (blog ? 'Updating…' : 'Publishing…') : blog ? 'Update' : 'Publish'}
              </button>
            )}
            <button type="button" className={barButton.outline} onClick={onSignOut}>
              Sign out
            </button>
          </>
        }
      >
        {leaving ? (
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-[15px] text-ink">Unsaved changes.</span>
            <button type="button" className={btnSm.danger} onClick={back}>
              Discard and go back
            </button>
            <button type="button" className={btnSm.ghost} onClick={() => setLeaving(false)}>
              Keep editing
            </button>
          </span>
        ) : (
          <button type="button" className={barLink} onClick={back}>
            <ArrowLeftIcon />
            All articles
          </button>
        )}
      </StudioBar>

      <div className={studioBody}>
        <h1 className="sr-only">{readOnly ? `Viewing: ${title}` : blog ? `Editing: ${blog.title}` : 'New article'}</h1>
        <p className="sr-only" role="status">
          {status}
        </p>
        {error && (
          <p className={`${errorNotice} mb-6`} role="alert">
            {error}
          </p>
        )}

        <div className="grid grid-cols-[280px_minmax(0,1fr)] items-start gap-x-8 gap-y-6 max-[900px]:grid-cols-[minmax(0,1fr)]">
          {/* Article settings. */}
          <aside className="rounded-xl border border-line bg-white p-6 min-[901px]:sticky min-[901px]:top-[92px]" aria-labelledby="art-settings">
            <h2 id="art-settings" className="mb-4 text-[15px] leading-[1.3] tracking-normal text-slate">
              Article settings
            </h2>
            <label className="flex flex-col gap-2 text-[15.5px] font-bold text-navy">
              <span>
                Topic <span className="font-normal text-slate">(optional)</span>
              </span>
              <select className={input} id="art-topic" value={topic} disabled={readOnly} onChange={(e) => change(setTopic)(e.target.value)}>
                <option value="">No topic</option>
                {topics.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          </aside>

          <div className="flex min-w-0 flex-col gap-7">
            {ready && !readOnly && <Toolbar editor={ready} onLink={() => setDialog('link')} onImage={() => setDialog('image')} />}

            {/* Cover image: click or drop. */}
            <input
              ref={coverInput}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                void uploadCover(file);
              }}
              tabIndex={-1}
              aria-hidden="true"
            />
            {coverSrc ? (
              <figure className="flex flex-col gap-3" onDragOver={(e) => !readOnly && e.preventDefault()} onDrop={dropCover}>
                <img src={coverSrc} alt="Article cover" className="block max-h-[440px] w-full rounded-xl border border-line object-cover" />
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
                <button
                  type="button"
                  className={cx(
                    'flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl border-[1.5px] border-dashed px-6 py-9 text-center disabled:cursor-wait',
                    dragging ? 'border-green bg-lime-wash' : 'border-control bg-white hover:border-green',
                  )}
                  disabled={busy === 'cover'}
                  onClick={() => coverInput.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={dropCover}
                >
                  <span className="text-green">
                    <ImagePlusIcon size={28} />
                  </span>
                  <span className="text-[17px] font-bold text-navy">{busy === 'cover' ? 'Uploading the cover image…' : 'Add a cover image'}</span>
                  <span className="max-w-[56ch] text-[15px] text-slate">
                    Shown on the article card and at the top of the article. JPEG, PNG, WebP or GIF up to {MAX_IMAGE_MB} MB.
                  </span>
                </button>
              )
            )}

            <div className="flex flex-col gap-4">
              <textarea
                ref={titleRef}
                className="w-full resize-none overflow-hidden border-0 bg-transparent p-0 text-[clamp(34px,4.6vw,52px)] leading-[1.06] font-bold tracking-[-.032em] text-navy placeholder:text-slate focus:outline-none"
                rows={1}
                placeholder="Article title"
                aria-label="Title"
                maxLength={300}
                value={title}
                readOnly={readOnly}
                onChange={(e) => change(setTitle)(e.target.value)}
              />
              {ready ? <EditorContent editor={ready} /> : <LoadingBlock text="Loading the editor…" />}
            </div>
          </div>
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
    </>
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
    }),
  });
  const chain = () => editor.chain().focus();
  const sep = <span className="mx-1.5 h-6 w-px flex-none bg-line" aria-hidden="true" />;

  return (
    <div
      className="sticky top-[76px] z-10 flex flex-wrap items-center gap-0.5 rounded-xl border border-line bg-white p-1.5 shadow-[0_8px_20px_-12px_rgba(16,30,44,.28)] max-[720px]:static"
      role="toolbar"
      aria-label="Formatting"
    >
      <label className="sr-only" htmlFor="art-block">
        Text style
      </label>
      <select
        id="art-block"
        className="h-9 cursor-pointer rounded-md border-0 bg-wash pr-2 pl-3 text-[15px] font-bold text-navy"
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
        <option value="p">Normal text</option>
        <option value="h1">Heading 1</option>
        <option value="h2">Heading 2</option>
        <option value="h3">Heading 3</option>
      </select>
      {sep}
      <ToolButton label="Bold" on={s.bold} run={() => chain().toggleBold().run()}>
        <BoldIcon />
      </ToolButton>
      <ToolButton label="Italic" on={s.italic} run={() => chain().toggleItalic().run()}>
        <ItalicIcon />
      </ToolButton>
      <ToolButton label="Bulleted list" on={s.bullet} run={() => chain().toggleBulletList().run()}>
        <ListIcon />
      </ToolButton>
      <ToolButton label="Numbered list" on={s.ordered} run={() => chain().toggleOrderedList().run()}>
        <ListOrderedIcon />
      </ToolButton>
      <ToolButton label="Quote" on={s.quote} run={() => chain().toggleBlockquote().run()}>
        <QuoteIcon />
      </ToolButton>
      <ToolButton label="Code block" on={s.code} run={() => chain().toggleCodeBlock().run()}>
        <CodeIcon />
      </ToolButton>
      <ToolButton label="Divider" run={() => chain().setHorizontalRule().run()}>
        <DividerIcon />
      </ToolButton>
      {sep}
      <ToolButton label={s.link ? 'Edit link' : 'Add link'} on={s.link} run={onLink}>
        <LinkIcon />
      </ToolButton>
      <ToolButton label="Add image" run={onImage}>
        <ImagePlusIcon />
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
