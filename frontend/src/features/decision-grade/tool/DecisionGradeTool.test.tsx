import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { DecisionGradeTool } from './DecisionGradeTool';

function renderTool(hash = '') {
  return render(
    <MemoryRouter initialEntries={['/decision-grade' + hash]}>
      <DecisionGradeTool />
    </MemoryRouter>,
  );
}

const railStamp = () => document.querySelector('[aria-label="Verdict and case status"] [data-stamp]');

describe('Decision Grade tool', () => {
  it('opens a worked sample and computes its brief', async () => {
    renderTool('#sample=claims&view=brief');
    const brief = await screen.findByRole('article');
    expect(within(brief).getByText('Now', { selector: '[data-stamp]' })).toBeInTheDocument();
    expect(brief).toHaveTextContent('Case status: Decision-grade, 8 of 8 conditions met.');
  });

  it('walks a new bet through triage and moves the verdict as answers change', async () => {
    const user = userEvent.setup();
    renderTool();
    await user.click(await screen.findByRole('button', { name: 'Start a two-minute triage' }));
    await user.type(screen.getByLabelText(/What is the bet\?/), 'Enterprise-wide assistant');
    expect(screen.getByText(/That name sounds like a program/)).toBeInTheDocument();
    for (const q of ['bounded', 'owner', 'metric', 'inputs', 'caught', 'quarter', 'payback']) await user.click(document.getElementById(`c-triage.${q}-y`)!);
    expect(railStamp()).toHaveTextContent('Strong candidate');
    await user.click(document.getElementById('c-triage.owner-n')!);
    expect(railStamp()).toHaveTextContent('Not a bet yet');
    await user.click(screen.getByRole('button', { name: 'Continue to frame' }));
    expect(screen.getByRole('heading', { name: 'Frame the bet' })).toBeInTheDocument();
  });

  it('keeps bets in the browser and lets the visitor delete one, with confirmation', async () => {
    const user = userEvent.setup();
    renderTool('#sample=priorauth');
    await screen.findByRole('heading', { name: 'Triage' });
    expect(localStorage.getItem('decision-grade-v2')).toContain('Prior-authorization');
    await user.click(screen.getByRole('button', { name: 'Decision Grade start' }));
    const del = screen.getByRole('button', { name: 'Delete' });
    await user.click(del);
    expect(del).toHaveTextContent('Confirm delete');
    await user.click(del);
    expect(screen.queryByRole('heading', { name: 'Your bets' })).not.toBeInTheDocument();
  });

  it('stops at five of the visitor’s own bets', async () => {
    const user = userEvent.setup();
    renderTool();
    for (let i = 0; i < 6; i++) {
      await user.click(await screen.findByRole('button', { name: 'Decision Grade start' }));
      await user.click(screen.getByRole('button', { name: 'Start a two-minute triage' }));
    }
    expect(await screen.findByRole('heading', { name: 'Five bets is the limit' })).toBeInTheDocument();
  });

  it('rejects a restore that is not a backup', async () => {
    const user = userEvent.setup();
    renderTool('#sample=claims');
    await screen.findByRole('heading', { name: 'Triage' });
    await user.click(screen.getByRole('button', { name: 'Back up' }));
    const box = screen.getByLabelText('Backup text');
    await user.clear(box);
    await user.type(box, 'not json');
    await user.click(screen.getByRole('button', { name: 'Restore' }));
    expect(screen.getByText(/That text is not a Decision Grade backup/)).toBeInTheDocument();
  });

  it('hides the first scorer’s numbers while the second scorer works', async () => {
    const user = userEvent.setup();
    renderTool('#sample=priorauth&view=score');
    await screen.findByRole('heading', { name: 'Score the bet' });
    expect(railStamp()).not.toBeNull();
    await user.click(screen.getByRole('button', { name: 'Second scorer, scoring blind' }));
    expect(screen.getByText('Hidden while the second scorer works.')).toBeInTheDocument();
    expect(railStamp()).toBeNull();
  });
});
