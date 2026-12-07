import React from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { GlowBox } from '../../../components/hud/GlowBox';
import { HUD_COLORS, HUD_FONT, HUD_FONT_BOLD, MONEY_COLORS, MONEY_SERIF } from '../../../constants/hud';
import { useStackPropCard } from '../../../lib/hooks/useStackProp';
import type { SpNight, SpPlay, SpTot } from '../../../lib/api/stackProp';
import { americanOdds, cardOrder, nightLabel, recordLine, resultTag, roiPct, signedUnits, unitsLabel } from '../../../lib/stackProp';

// Stack & Prop inside Tommy (7 Dec 2026): the latest card, best bets first, and the tracked record, read through the
// stack-prop edge function from the Stack & Prop site. Nothing here is typed in: every number comes from its results ledger.

const toneColor = { win: HUD_COLORS.mint, loss: HUD_COLORS.amber, flat: HUD_COLORS.mintSoft, open: HUD_COLORS.mintSoft } as const;

function Head({ label, right }: { label: string; right?: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 20, marginBottom: 10 }}>
      <Text style={{ fontFamily: HUD_FONT_BOLD, fontSize: 10, color: MONEY_COLORS.brass, letterSpacing: 2.5 }}>{label.toUpperCase()}</Text>
      {right ? <Text style={{ fontFamily: HUD_FONT, fontSize: 10, color: HUD_COLORS.mintSoft }}>{right}</Text> : null}
    </View>
  );
}

function Stat({ label, t }: { label: string; t: SpTot }) {
  const graded = t.w + t.l + t.p;
  return (
    <View style={{ width: '50%', paddingVertical: 8 }}>
      <Text style={{ fontFamily: HUD_FONT, fontSize: 9, letterSpacing: 1.5, color: HUD_COLORS.mintSoft }}>{label.toUpperCase()}</Text>
      {graded ? (
        <>
          <Text style={{ fontFamily: MONEY_SERIF, fontSize: 20, color: MONEY_COLORS.cream, marginTop: 2 }}>{recordLine(t)}</Text>
          <Text style={{ fontFamily: HUD_FONT_BOLD, fontSize: 11, color: t.units >= 0 ? HUD_COLORS.mint : HUD_COLORS.amber }}>
            {`${signedUnits(t.units)}${roiPct(t) ? ` · ${roiPct(t)}` : ''}`}
          </Text>
        </>
      ) : (
        <Text style={{ fontFamily: HUD_FONT, fontSize: 12, color: HUD_COLORS.mintSoft, marginTop: 4 }}>none graded yet</Text>
      )}
    </View>
  );
}

function PlayRow({ p }: { p: SpPlay }) {
  const tag = resultTag(p);
  const best = p.tier === 'top';
  const kind = best ? 'BEST BET' : p.kind === 'stack' ? 'STACK' : p.kind === 'long shot' ? 'LONG SHOT' : 'STRAIGHT';
  return (
    <GlowBox glow={best} style={{ padding: 14, marginBottom: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
        <Text style={{ fontFamily: HUD_FONT_BOLD, fontSize: 9, letterSpacing: 2, color: best ? MONEY_COLORS.brass : HUD_COLORS.mintSoft }}>
          {`${kind} · ${unitsLabel(p.units)}`}
        </Text>
        <Text style={{ fontFamily: HUD_FONT_BOLD, fontSize: 9, letterSpacing: 1.5, color: toneColor[tag.tone] }}>{tag.text}</Text>
      </View>
      {p.legs.map((l, i) => (
        <View key={i} style={{ marginTop: i ? 6 : 0 }}>
          <Text style={{ fontFamily: HUD_FONT_BOLD, fontSize: 14, color: HUD_COLORS.text }}>{l.label}</Text>
          <Text style={{ fontFamily: HUD_FONT, fontSize: 10, color: HUD_COLORS.mintSoft, marginTop: 2 }}>
            {`${l.league} · ${l.matchup}${p.legs.length > 1 ? ` · ${americanOdds(l.odds)}` : ''}`}
          </Text>
        </View>
      ))}
      <Text style={{ fontFamily: MONEY_SERIF, fontSize: 16, color: MONEY_COLORS.cream, marginTop: 8 }}>
        {`${americanOdds(p.odds)}${p.book ? ` at ${p.book}` : ''}`}
      </Text>
      {p.why ? (
        <Text style={{ fontFamily: HUD_FONT, fontSize: 10, lineHeight: 15, color: HUD_COLORS.mintSoft, marginTop: 6 }}>{p.why}</Text>
      ) : null}
    </GlowBox>
  );
}

function Night({ n, first }: { n: SpNight; first: boolean }) {
  const staked = n.plays.reduce((a, p) => a + p.units, 0);
  const graded = n.tot.w + n.tot.l + n.tot.p;
  const right = n.reset ? 'reset day, not counted' : graded ? `${recordLine(n.tot)} · ${signedUnits(n.tot.units)}` : `${n.plays.length} plays · ${staked}u`;
  return (
    <View>
      <Head label={first ? `Tonight · ${nightLabel(n.date)}` : nightLabel(n.date)} right={right} />
      {n.plays.length ? cardOrder(n.plays).map((p) => <PlayRow key={p.id} p={p} />) : (
        <Text style={{ fontFamily: HUD_FONT, fontSize: 12, color: HUD_COLORS.mintSoft }}>no plays on this card</Text>
      )}
    </View>
  );
}

export default function PicksScreen() {
  const { data, isLoading, isError, error, isRefetching, refetch, dataUpdatedAt } = useStackPropCard();
  const notSet = isError && /not_configured/.test(String((error as Error)?.message ?? ''));

  return (
    <View style={{ flex: 1, backgroundColor: HUD_COLORS.bg }}>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 56 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={HUD_COLORS.mint} />}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontFamily: HUD_FONT_BOLD, fontSize: 12, letterSpacing: 4, color: MONEY_COLORS.brass }}>STACK & PROP</Text>
          {data ? (
            <Text style={{ fontFamily: HUD_FONT, fontSize: 9, color: HUD_COLORS.mintSoft }}>
              {`updated ${new Date(dataUpdatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
            </Text>
          ) : null}
        </View>

        {isLoading ? (
          <GlowBox style={{ padding: 16, marginTop: 16 }}>
            <Text style={{ fontFamily: HUD_FONT, fontSize: 12, color: HUD_COLORS.mintSoft }}>pulling the card…</Text>
          </GlowBox>
        ) : null}
        {isError ? (
          <GlowBox style={{ padding: 16, marginTop: 16 }}>
            <Text style={{ fontFamily: HUD_FONT, fontSize: 12, lineHeight: 19, color: HUD_COLORS.amber }}>
              {notSet
                ? 'stack-prop needs its two secrets (SP_SITE_URL, SP_BYPASS). see DEPLOY-STACK-PROP.md.'
                : 'card feed is down. is the stack-prop function deployed? pull down to retry.'}
            </Text>
          </GlowBox>
        ) : null}

        {data ? (
          <>
            <Head label="The record" right={`since ${nightLabel(data.recordStart)}`} />
            <GlowBox style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                <Stat label="All plays" t={data.record} />
                <Stat label="Best bets" t={data.bestBets} />
                <Stat label="Straights" t={data.straights} />
                <Stat label="Stacks" t={data.stacks} />
                <Stat label="Long shots" t={data.longShots} />
              </View>
            </GlowBox>
            {data.nights.map((n, i) => (
              <Night key={n.date} n={n} first={i === 0} />
            ))}
            <Text style={{ fontFamily: HUD_FONT, fontSize: 9, letterSpacing: 1, color: HUD_COLORS.mintSoft, marginTop: 10 }}>
              {`RECORD FROM THE RESULTS LEDGER${data.resetDays.length ? ` · RESET DAYS LEFT OUT: ${data.resetDays.join(', ')}` : ''} · 21+ · NOT FINANCIAL ADVICE · 1-800-GAMBLER`}
            </Text>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}
