import { describe, expect, it } from 'vitest';
import { MAX_OWN_BETS, MAX_STORED_BETS, newBet } from '../logic';
import * as M from './model';

const withOwnBets = (n: number): M.ToolModel => {
  let m = M.emptyModel();
  for (let i = 0; i < n; i++) m = M.addBet(m).model;
  return m;
};

describe('routeHash', () => {
  it('turns a triage link into a new bet on the Triage step', () => {
    const res = M.routeHash(M.emptyModel(), '#triage=yyyyyny', false)!;
    const bet = M.currentBet(res.model)!;
    expect(res.model.view).toBe('triage');
    expect(bet.triage).toEqual({ bounded: 'y', owner: 'y', metric: 'y', inputs: 'y', caught: 'y', quarter: 'n', payback: 'y' });
  });

  it('refuses a triage link once five own bets exist, and says why', () => {
    const res = M.routeHash(withOwnBets(MAX_OWN_BETS), '#triage=yyyyyyy', false)!;
    expect(res.notice?.title).toBe('Five bets is the limit');
    expect(res.model.bets).toHaveLength(MAX_OWN_BETS);
  });

  it('opens a sample on the requested step, reusing it if already open', () => {
    const a = M.routeHash(M.emptyModel(), '#sample=claims&view=brief', true)!.model;
    expect(a.view).toBe('brief');
    expect(M.currentBet(a)?.sample).toBe('claims');
    const b = M.routeHash(a, '#sample=claims&view=nonsense', false)!.model;
    expect(b.bets).toHaveLength(1);
    expect(b.view).toBe('triage');
  });

  it('only shows a step when a bet is open', () => {
    expect(M.routeHash(M.emptyModel(), '#brief', false)).toBeNull();
    expect(M.routeHash(M.emptyModel(), '#brief', true)!.model.view).toBe('home');
  });

  it('ignores unrelated anchors such as the skip link', () => {
    expect(M.routeHash(M.emptyModel(), '#main', false)).toBeNull();
  });
});

describe('storage', () => {
  it('rebuilds stored bets, drops duplicates and caps the list', () => {
    const b = newBet();
    const many = Array.from({ length: 20 }, (_, i) => ({ ...newBet(), id: 'bet' + i }));
    const m = M.loadInto(M.emptyModel(), { bets: [b, b, ...many], cur: b.id, logo: 'javascript:alert(1)' });
    expect(m.bets.length).toBeLessThanOrEqual(MAX_STORED_BETS);
    expect(new Set(m.bets.map((x) => x.id)).size).toBe(m.bets.length);
    expect(m.cur).toBe(b.id);
    expect(m.logo).toBe('');
  });

  it('ignores data that is not a backup', () => {
    const m = M.emptyModel();
    expect(M.loadInto(m, { nope: true })).toBe(m);
    expect(M.loadInto(m, 'x')).toBe(m);
  });

  it('round-trips through localStorage under the v1 key', () => {
    const m = M.openSample(M.emptyModel(), 'priorauth');
    M.saveStored(m);
    expect(localStorage.getItem('decision-grade-v2')).toContain('Prior-authorization');
    expect(M.loadStored(M.emptyModel()).bets[0]?.name).toBe(m.bets[0]?.name);
  });
});

describe('editing', () => {
  it('updates a copy of the open bet, never the original', () => {
    const m = M.openSample(M.emptyModel(), 'claims');
    const before = m.bets[0]!;
    const next = M.withBet(m, (b) => void (b.name = 'Changed'));
    expect(next.bets[0]!.name).toBe('Changed');
    expect(before.name).toBe('First-draft replies to claims status emails');
  });

  it('returns to the start screen when the open bet is deleted', () => {
    const m = M.openSample(M.emptyModel(), 'claims');
    const after = M.goTo(M.deleteBet(m, m.cur!), 'brief');
    expect(after.cur).toBeNull();
    expect(after.view).toBe('home');
  });
});
