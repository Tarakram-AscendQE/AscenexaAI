import { describe, expect, it } from 'vitest';
import { sample, verdict } from '../logic';
import { briefText, nextSteps, recLine } from './brief';

describe('brief', () => {
  it('writes the claims sample as a complete plain-text brief', () => {
    const text = briefText(sample('claims'));
    expect(text).toMatch(/^AI INITIATIVE DECISION BRIEF \/ Example Mutual Insurance\nFirst-draft replies to claims status emails\n\nVERDICT: NOW\n/);
    expect(text).toContain('Start a controlled pilot of “First-draft replies to claims status emails” now.');
    expect(text).toContain('VALUE AFTER TWELVE MONTHS (net of build and running cost)');
    expect(text).toContain('Case status: Decision-grade, 8 of 8 conditions met.');
    expect(text.trimEnd().endsWith('Prepared with Decision Grade by AscenexaAI.')).toBe(true);
  });

  it('says a triage-only bet needs the full pass', () => {
    const b = sample('assistant');
    expect(recLine(b, verdict(b))).toContain('has had a triage read only');
    expect(briefText(b)).toContain('VERDICT: TRIAGE READ, NOT A BET YET');
  });

  it('points to at most three relevant next steps, never twice to the same place', () => {
    for (const k of ['claims', 'priorauth', 'assistant'] as const) {
      const b = sample(k);
      const steps = nextSteps(b, verdict(b));
      expect(steps.length).toBeGreaterThan(0);
      expect(steps.length).toBeLessThanOrEqual(3);
      expect(new Set(steps.map((s) => s.to)).size).toBe(steps.length);
      for (const s of steps) expect(s.to).toMatch(/^\/(services|ai-dlc|solutions)/);
    }
    const pa = sample('priorauth');
    expect(nextSteps(pa, verdict(pa))[0]?.title).toBe('AI assurance & quality engineering');
  });
});
