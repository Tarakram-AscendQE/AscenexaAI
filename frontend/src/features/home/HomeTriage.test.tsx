import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { HomeTriage } from './HomeTriage';

const renderTriage = () =>
  render(
    <MemoryRouter>
      <HomeTriage />
    </MemoryRouter>,
  );

describe('HomeTriage', () => {
  it('asks seven questions and links the read into the tool', async () => {
    const user = userEvent.setup();
    renderTriage();
    expect(screen.getByText('Question 1 of 7. Think of one AI idea you are weighing.')).toBeInTheDocument();
    for (let i = 0; i < 7; i++) await user.click(screen.getByRole('button', { name: i === 2 ? 'No' : 'Yes' }));
    const stamp = screen.getByText('Prize unproven');
    expect(stamp).toHaveAttribute('data-verdict', 'park');
    expect(stamp).toHaveClass('motion-safe:animate-stamp-hit');
    expect(screen.getByRole('link', { name: 'Turn this read into a verdict' })).toHaveAttribute('href', '/decision-grade#triage=yynyyyy');
  });

  it('goes back a question, and remembers answers for this browser session', async () => {
    const user = userEvent.setup();
    const { unmount } = renderTriage();
    await user.click(screen.getByRole('button', { name: 'Yes' }));
    await user.click(screen.getByRole('button', { name: 'Partly' }));
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText(/Question 2 of 7/)).toBeInTheDocument();
    unmount();
    renderTriage();
    expect(screen.getByText(/Question 2 of 7/)).toBeInTheDocument();
  });

  it('ignores a tampered session value', () => {
    sessionStorage.setItem('ascenexa-home-triage', '<img>');
    renderTriage();
    expect(screen.getByText(/Question 1 of 7/)).toBeInTheDocument();
  });
});
