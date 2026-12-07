import { describe, expect, it } from 'vitest';
import { americanOdds, cardOrder, nightLabel, recordLine, resultTag, roiPct, signedUnits } from '../stackProp';
import type { SpPlay } from '../api/stackProp';

const play = (id: string, kind: SpPlay['kind'], tier: SpPlay['tier'] = null, extra: Partial<SpPlay> = {}): SpPlay => ({
  id, kind, tier, units: 1, odds: -110, book: 'DK', result: 'pending', resultUnits: null, why: null, addedAt: null, legs: [], ...extra,
});

describe('stackProp formatting', () => {
  it('formats odds, units and records', () => {
    expect(americanOdds(150)).toBe('+150');
    expect(americanOdds(-110)).toBe('-110');
    expect(signedUnits(5.95)).toBe('+5.95u');
    expect(signedUnits(-2.5)).toBe('−2.50u');
    expect(recordLine({ n: 3, w: 2, l: 1, p: 0, pending: 0, units: 1, risked: 3 })).toBe('2-1');
    expect(recordLine({ n: 3, w: 1, l: 1, p: 1, pending: 0, units: 0, risked: 3 })).toBe('1-1-1');
    expect(roiPct({ n: 1, w: 1, l: 0, p: 0, pending: 0, units: 0.91, risked: 1 })).toBe('+91.0%');
    expect(roiPct({ n: 0, w: 0, l: 0, p: 0, pending: 0, units: 0, risked: 0 })).toBeNull();
  });
  it('puts best bets first, then straights, Stacks, long shot', () => {
    const order = cardOrder([play('s', 'stack'), play('l', 'long shot'), play('a', 'straight'), play('b', 'straight', 'top')]).map((p) => p.id);
    expect(order).toEqual(['b', 'a', 's', 'l']);
  });
  it('tags results', () => {
    expect(resultTag(play('a', 'straight', null, { result: 'win', resultUnits: 0.91 })).text).toBe('WON +0.91u');
    expect(resultTag(play('a', 'straight', null, { result: 'loss', resultUnits: -1 })).tone).toBe('loss');
    expect(resultTag(play('a', 'straight')).text).toBe('OPEN');
  });
  it('labels a night without timezone drift', () => {
    expect(nightLabel('2026-12-07')).toBe('Mon, Dec 7');
  });
});
