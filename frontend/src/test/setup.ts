import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
  try {
    localStorage.clear();
    sessionStorage.clear();
  } catch {
    /* storage may be unavailable in some environments */
  }
});

// jsdom does not implement <dialog>. Give it the minimum the tool uses.
if (typeof HTMLDialogElement !== 'undefined' && !(HTMLDialogElement.prototype as Partial<HTMLDialogElement>).showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

// jsdom has no scrolling.
window.scrollTo = () => {};
Element.prototype.scrollIntoView = () => {};

// jsdom has no layout. ProseMirror (the blog editor) measures ranges to scroll the selection into view.
const range = Range.prototype as Partial<Range>;
if (!range.getClientRects) range.getClientRects = () => Object.assign([], { item: () => null });
if (!range.getBoundingClientRect) range.getBoundingClientRect = () => new DOMRect(0, 0, 0, 0);
const doc = document as Partial<Document>;
if (!doc.elementFromPoint) doc.elementFromPoint = () => null;
