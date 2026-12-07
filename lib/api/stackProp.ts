import { supabase } from '../supabase';

// Mirrors GET /api/card on the Stack & Prop site (web/app/api/card/route.ts in bytommynewman/stack-and-prop).
export type SpTot = { n: number; w: number; l: number; p: number; pending: number; units: number; risked: number };
export type SpLeg = { label: string; league: string; matchup: string; odds: number };
export type SpPlay = {
  id: string;
  kind: 'straight' | 'stack' | 'long shot';
  units: number;
  tier: 'top' | null;
  odds: number;
  book: string | null;
  result: 'pending' | 'win' | 'loss' | 'push' | 'void';
  resultUnits: number | null;
  why: string | null;
  addedAt: string | null;
  legs: SpLeg[];
};
export type SpNight = { date: string; reset: string | null; tot: SpTot; plays: SpPlay[] };
export type SpCard = {
  builtAt: string;
  latest: string | null;
  recordStart: string;
  resetDays: string[];
  record: SpTot;
  straights: SpTot;
  stacks: SpTot;
  longShots: SpTot;
  bestBets: SpTot;
  nights: SpNight[];
};

export async function fetchStackPropCard(nights = 3): Promise<SpCard> {
  const { data, error } = await supabase.functions.invoke('stack-prop', { body: { nights } });
  if (error) {
    // A non-2xx reply carries its JSON body on error.context (a Response); surface the function's own reason, e.g. not_configured.
    let reason = 'stack_prop_failed';
    try {
      const body = await (error as { context?: Response }).context?.json();
      if (typeof body?.error === 'string') reason = body.error;
    } catch {
      // body not JSON: keep the generic reason
    }
    throw new Error(reason);
  }
  const record = data as Record<string, unknown>;
  if (!record || !Array.isArray(record.nights)) throw new Error((record?.error as string) ?? 'stack_prop_failed');
  return data as SpCard;
}
