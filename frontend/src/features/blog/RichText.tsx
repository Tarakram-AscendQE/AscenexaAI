/**
 * Renders an article body (TipTap JSON) as plain React elements. No HTML strings are injected, so
 * stored content cannot run script, and public pages do not need the editor's code at all.
 * Unknown node types render their children; unsafe links render as text.
 */
import type { ReactNode } from 'react';
import { safeImageSrc } from './format';
import type { DocNode } from './types';

/** Article body typography: the site's type scale, a readable measure, quiet rules. Headings are separate. */
export const proseBody =
  'max-w-[68ch] text-[18.5px] leading-[1.7] text-ink [&_p]:mt-4.5 [&_p:first-child]:mt-0 [&_ul]:mt-4.5 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mt-4.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mt-1.5 [&_li>p]:mt-0 [&_li::marker]:text-green [&_blockquote]:mt-6 [&_blockquote]:pl-6 [&_blockquote]:text-slate [&_blockquote]:italic [&_pre]:mt-5 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-navy [&_pre]:p-4.5 [&_pre]:text-[15px] [&_pre]:leading-[1.55] [&_pre]:text-on-navy [&_:not(pre)>code]:rounded-[3px] [&_:not(pre)>code]:bg-wash [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-px [&_:not(pre)>code]:text-[.9em] [&_hr]:my-10 [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-line [&_figure]:mt-7 [&_img]:block [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-md [&_img]:border [&_img]:border-line';

/** Published heading sizes: the article title is the page's h1, so body headings start at h2. */
export const proseHeadings =
  '[&_h2]:mt-11 [&_h2]:mb-3.5 [&_h2]:text-[clamp(26px,3vw,32px)] [&_h2]:leading-[1.15] [&_h2]:tracking-[-.025em] [&_h3]:mt-9 [&_h3]:mb-3 [&_h3]:text-[23px] [&_h3]:leading-[1.25] [&_h3]:tracking-[-.015em] [&_h4]:mt-7 [&_h4]:mb-2.5 [&_h4]:text-[19px]';

export const proseClass = `${proseBody} ${proseHeadings}`;

const SAFE_HREF = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i;

function applyMarks(node: DocNode, key: string): ReactNode {
  let out: ReactNode = node.text ?? '';
  for (const [i, mark] of (node.marks ?? []).entries()) {
    const k = `${key}m${i}`;
    switch (mark.type) {
      case 'bold':
        out = <strong key={k}>{out}</strong>;
        break;
      case 'italic':
        out = <em key={k}>{out}</em>;
        break;
      case 'underline':
        out = <u key={k}>{out}</u>;
        break;
      case 'strike':
        out = <s key={k}>{out}</s>;
        break;
      case 'code':
        out = <code key={k}>{out}</code>;
        break;
      case 'link': {
        const href = typeof mark.attrs?.href === 'string' ? mark.attrs.href.trim() : '';
        if (!SAFE_HREF.test(href)) break;
        const external = /^https?:\/\//i.test(href);
        out = (
          <a key={k} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {out}
            {external && <span className="sr-only"> (opens in a new tab)</span>}
          </a>
        );
        break;
      }
      default:
        break;
    }
  }
  return out;
}

/** Headings shift down one level: the article title is the page's only h1. */
const HEADING = { 1: 'h2', 2: 'h3', 3: 'h4' } as const;

function renderNode(node: DocNode, key: string): ReactNode {
  const kids = () => (node.content ?? []).map((c, i) => renderNode(c, `${key}.${i}`));
  switch (node.type) {
    case 'text':
      return applyMarks(node, key);
    case 'paragraph':
      return <p key={key}>{kids()}</p>;
    case 'heading': {
      const level = Number(node.attrs?.level);
      const Tag = HEADING[level === 1 || level === 2 || level === 3 ? level : 3];
      return <Tag key={key}>{kids()}</Tag>;
    }
    case 'bulletList':
      return <ul key={key}>{kids()}</ul>;
    case 'orderedList': {
      const start = Number(node.attrs?.start);
      return (
        <ol key={key} start={Number.isInteger(start) && start !== 1 ? start : undefined}>
          {kids()}
        </ol>
      );
    }
    case 'listItem':
      return <li key={key}>{kids()}</li>;
    case 'blockquote':
      return <blockquote key={key}>{kids()}</blockquote>;
    case 'codeBlock':
      return (
        <pre key={key}>
          <code>{kids()}</code>
        </pre>
      );
    case 'horizontalRule':
      return <hr key={key} />;
    case 'hardBreak':
      return <br key={key} />;
    case 'image': {
      const src = safeImageSrc(node.attrs?.src);
      if (!src) return null;
      const alt = typeof node.attrs?.alt === 'string' ? node.attrs.alt : '';
      const title = typeof node.attrs?.title === 'string' && node.attrs.title ? node.attrs.title : null;
      return (
        <figure key={key}>
          <img src={src} alt={alt} loading="lazy" decoding="async" />
          {title && <figcaption className="mt-2 text-[15px] text-slate">{title}</figcaption>}
        </figure>
      );
    }
    default:
      return kids();
  }
}

export function RichText({ doc, className }: { doc: DocNode; className?: string }) {
  return <div className={className ?? proseClass}>{renderNode(doc, 'n')}</div>;
}
