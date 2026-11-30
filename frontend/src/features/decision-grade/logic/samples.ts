/** Three invented worked samples. Their verdicts are computed by the rules, never typed in. */
import { newBet } from './rules';
import type { Bet, Proof, ProofLevel, SampleKey } from './types';

const P = (l: ProofLevel, src?: string): Proof => ({ l, src: src || '' });

export function sample(k: SampleKey): Bet {
  const b = newBet();
  b.sample = k;
  if (k === 'claims') {
    b.name = 'First-draft replies to claims status emails';
    b.org = 'Example Mutual Insurance';
    b.triage = { bounded: 'y', owner: 'y', metric: 'y', inputs: 'y', caught: 'y', quarter: 'y', payback: 'y' };
    b.frame = {
      from: 'A customer status email arrives in the claims inbox',
      to: 'The agent reviews, edits and sends the reply',
      owner: 'Head of Claims Operations',
      users: '42 Tier-1 claims agents',
      kpi: 'Average handling time per status email',
      wrong: 'caught',
      oversight: 'all',
    };
    b.scores = { w: [4, 5, 4], b: [4, 4, 4], g: [4, 4, 4] };
    b.scores2 = { w: [4, 4, 4], b: [4, 3, 4], g: [5, 4, 4] };
    b.scorer2 = 'Finance business partner';
    b.proof = {
      w: P('cor', 'COO and Head of Claims, October operations review'),
      b: P('doc', 'Inbox export and CRM integration spec'),
      g: P('cor', 'Privacy office and Claims QA lead'),
      val: P('doc', 'Workforce dashboard, 12-month average'),
      ready: P('cor', 'IT platform lead and Claims QA lead'),
    };
    b.value = {
      mode: 'time',
      vol: 18000,
      mins: 7,
      rate: 38,
      per: null,
      imp: [20, 35, 45],
      adopt: [50, 70, 85],
      review: 20,
      bank: 80,
      build: 60000,
      run: 4000,
      ramp: 4,
      cur: '$',
    };
    b.ready = [
      { s: 4, owner: '' },
      { s: 3, owner: 'Knowledge manager' },
      { s: 4, owner: '' },
      { s: 4, owner: '' },
      { s: 3, owner: 'Claims QA lead' },
      { s: 4, owner: '' },
    ];
    b.guard = {
      risks: ['Wrong or made-up answers', 'Over-reliance by users'],
      target: 'Handling time from 7 to 5 minutes per status email',
      pause: 'More than 1 in 20 drafts needs a factual correction',
      owner: 'Claims QA lead',
    };
    b.asks = {
      pilot: { who: 'Chief Operating Officer', delay: 'Each quarter of delay keeps response time at two days' },
      owner: { who: 'Chief Operating Officer', delay: 'Without an owner nobody can stop the pilot' },
      cost: { who: 'Finance director, Operations', delay: 'The pilot cannot start without a funded platform' },
    };
  }
  if (k === 'priorauth') {
    b.name = 'Prior-authorization packet summaries for nurse reviewers';
    b.org = 'Example Health Plan';
    b.triage = { bounded: 'y', owner: 'y', metric: 'p', inputs: 'p', caught: 'p', quarter: 'p', payback: 'p' };
    b.frame = {
      from: 'A provider submits a prior-authorization request with clinical documents',
      to: 'The nurse reviewer reads the summary and records a determination',
      owner: 'Director of Utilization Management',
      users: '60 nurse reviewers',
      kpi: 'Review time per request',
      wrong: 'severe',
      oversight: 'all',
    };
    b.scores = { w: [5, 4, 4], b: [3, 3, 3], g: [2, 2, 3] };
    b.proof = {
      w: P('cor', 'Chief Medical Officer and UM director'),
      b: P('asm'),
      g: P('cor', 'Compliance review notes, September'),
      val: P('asm'),
      ready: P('asm'),
    };
    b.value = {
      mode: 'time',
      vol: 9000,
      mins: 22,
      rate: 55,
      per: null,
      imp: [15, 30, 40],
      adopt: [40, 60, 80],
      review: 30,
      bank: 80,
      build: 180000,
      run: 9000,
      ramp: 6,
      cur: '$',
    };
    b.ready = [
      { s: 4, owner: '' },
      { s: 3, owner: '' },
      { s: 2, owner: '' },
      { s: 2, owner: 'Chief Compliance Officer' },
      { s: 2, owner: '' },
      { s: 3, owner: '' },
    ];
    b.guard = { risks: ['Wrong or made-up answers', 'Sensitive data exposure', 'Regulatory breach'], target: '', pause: '', owner: '' };
    b.asks = { owner: { who: 'Chief Medical Officer', delay: '' } };
  }
  if (k === 'assistant') {
    b.name = 'Company-wide AI assistant for every team';
    b.org = 'Example Software Co.';
    b.triage = { bounded: 'n', owner: 'n', metric: 'n', inputs: 'p', caught: 'p', quarter: 'n', payback: 'p' };
  }
  return b;
}
