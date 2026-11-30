import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { NoteBuilder } from './NoteBuilder';

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <NoteBuilder />
    </MemoryRouter>,
  );

describe('NoteBuilder', () => {
  it('preselects a topic passed in the address', () => {
    renderAt('/contact?topic=harness');
    expect(screen.getByRole('combobox')).toHaveValue('harness');
    expect(screen.getByText(/I would like to talk about Custom AI-DLC harness engineering\./)).toBeInTheDocument();
  });

  it('updates the note as the visitor types, and copies it', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    renderAt('/contact');
    await user.click(screen.getByRole('button', { name: 'An enterprise IT team' }));
    await user.type(screen.getByLabelText(/The workflow or idea/), 'Invoice matching');
    expect(screen.getByText(/We are an enterprise IT team\./)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Copy the note' }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('The workflow or idea: Invoice matching'));
    expect(screen.getByRole('status')).toHaveTextContent('Copied. Paste it into a LinkedIn message.');
  });

  it('tells the visitor when copying is blocked', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) }, configurable: true });
    renderAt('/contact');
    await user.click(screen.getByRole('button', { name: 'Copy the note' }));
    expect(screen.getByRole('status')).toHaveTextContent('Copy was blocked.');
  });

  it('offers email only when an address is configured', () => {
    renderAt('/contact');
    expect(screen.queryByRole('link', { name: 'Open in email' })).not.toBeInTheDocument();
  });
});
