// Pure formatting for the Picks tab (Stack & Prop). Kept out of the screen so vitest covers it.
import type { SpPlay, SpTot } from './api/stackProp';

export const americanOdds = (o: number): string => (o > 0 ? `+${o}` : `${o}`);

export const signedUnits = (u: number): string => `${u > 0 ? '+' : u < 0 ? '−' : ''}${Math.abs(u).toFixed(2)}u`;

export const unitsLabel = (u: number): string => `${Number.isInteger(u) ? u : u.toString()}u`;

export function recordLine(t: SpTot): string {
  return `${t.w}-${t.l}${t.p ? `-${t.p}` : ''}`;
}

export function roiPct(t: SpTot): string | null {
  return t.risked ? `${t.units >= 0 ? '+' : ''}${((t.units / t.risked) * 100).toFixed(1)}%` : null;
}

/** Best bets first, then straights, Stacks, the long shot; inside each, the order the card has them. */
export function cardOrder(plays: SpPlay[]): SpPlay[] {
  const rank = (p: SpPlay) => (p.tier === 'top' ? 0 : p.kind === 'straight' ? 1 : p.kind === 'stack' ? 2 : 3);
  return plays.map((p, i) => ({ p, i })).sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i).map((x) => x.p);
}

export function resultTag(p: SpPlay): { text: string; tone: 'win' | 'loss' | 'flat' | 'open' } {
  if (p.result === 'win') return { text: `WON ${signedUnits(p.resultUnits ?? 0)}`, tone: 'win' };
  if (p.result === 'loss') return { text: `LOST ${signedUnits(p.resultUnits ?? -p.units)}`, tone: 'loss' };
  if (p.result === 'push' || p.result === 'void') return { text: p.result.toUpperCase(), tone: 'flat' };
  return { text: 'OPEN', tone: 'open' };
}

/** "Mon, Dec 7" from YYYY-MM-DD without timezone drift. */
export function nightLabel(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
}
