import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Alert, Dimensions, FlatList, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Surface, Text } from 'react-native-paper';

import { useGame } from '../context/GameContext';
import { gradients, theme } from '../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = theme.spacing.sm;
const HORIZONTAL_PADDING = theme.spacing.md;
const CARD_WIDTH = SCREEN_WIDTH - HORIZONTAL_PADDING * 2;

const teamLabel = (team: string[]) => team.join(' · ');

export function CourtsScreen() {
  const { gameCode, gameConfig, players, matches, matchScores, currentMatches, nextMatches, setMatchScore } = useGame();
  const [draftScores, setDraftScores] = useState<Record<string, { team1: string; team2: string }>>({});

  const counts = useMemo(
    () => ({
      live: currentMatches.size,
      next: nextMatches.size,
      done: matchScores.size,
    }),
    [currentMatches.size, matchScores.size, nextMatches.size],
  );

  const updateDraft = (matchId: string, team: 'team1' | 'team2', value: string) => {
    setDraftScores((current) => ({
      ...current,
      [matchId]: {
        ...(current[matchId] ?? { team1: '', team2: '' }),
        [team]: value.replace(/[^0-9]/g, '').slice(0, 2),
      },
    }));
  };

  const confirmScore = async (matchId: string) => {
    const draft = draftScores[matchId];
    if (!draft?.team1 || !draft?.team2) {
      Alert.alert('Missing score', 'Enter both sides before confirming the result.');
      return;
    }
    await setMatchScore(matchId, { team1: Number(draft.team1), team2: Number(draft.team2) });
  };

  const badgeStyle = (state: 'Live' | 'Next' | 'Later' | 'Done') => {
    switch (state) {
      case 'Live':
        return [styles.badge, styles.liveBadge];
      case 'Next':
        return [styles.badge, styles.nextBadge];
      case 'Done':
        return [styles.badge, styles.doneBadge];
      default:
        return [styles.badge, styles.laterBadge];
    }
  };

  const badgeTextStyle = (state: 'Live' | 'Next' | 'Later' | 'Done') => {
    switch (state) {
      case 'Live':
        return styles.liveBadgeText;
      case 'Next':
        return styles.nextBadgeText;
      case 'Done':
        return styles.doneBadgeText;
      default:
        return styles.laterBadgeText;
    }
  };

  const renderMatchCard = useCallback(({ item: match }: { item: typeof matches[0] }) => {
    const score = draftScores[match.id] ?? {
      team1: match.score?.team1?.toString() ?? '',
      team2: match.score?.team2?.toString() ?? '',
    };
    // Determine state from parent scope via closure — we'll recompute inline
    return (
      <View style={styles.matchCard}>
        <View style={styles.matchQueueHeader}>
          <View style={styles.badgeLater}>
            <Text style={styles.badgeLaterText}>{match.clockStartTime ?? `${match.startTime} min`}</Text>
          </View>
        </View>

        <View style={styles.teamBlock}>
          <Text style={styles.teamName}>{teamLabel(match.team1)}</Text>
          <TextInput
            style={styles.scoreInput}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor={theme.colors.textMuted}
            value={score.team1}
            onChangeText={(value) => updateDraft(match.id, 'team1', value)}
          />
        </View>

        <View style={styles.vsDivider}><Text style={styles.vsText}>vs</Text></View>

        <View style={styles.teamBlock}>
          <Text style={styles.teamName}>{teamLabel(match.team2)}</Text>
          <TextInput
            style={styles.scoreInput}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor={theme.colors.textMuted}
            value={score.team2}
            onChangeText={(value) => updateDraft(match.id, 'team2', value)}
          />
        </View>

        <TouchableOpacity activeOpacity={0.92} onPress={() => void confirmScore(match.id)}>
          <LinearGradient colors={gradients.accent} style={styles.confirmButton}>
            <Text style={styles.confirmButtonText}>Confirm & next</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  }, [draftScores, updateDraft, confirmScore]);

  // Build per-court data with computed states
  const courtData = useMemo(() => {
    return gameConfig.courtConfigs.map((config) => {
      const queue = matches.filter((m) => m.court === config.courtNumber);
      const live = currentMatches.get(config.courtNumber);
      const next = nextMatches.get(config.courtNumber);

      // Separate into "active" (live + next, always visible) and "upcoming" (carousel)
      const activeMatches = queue.filter((m) => {
        const isLive = live?.id === m.id;
        const isNext = next?.id === m.id;
        const isDone = matchScores.has(m.id);
        return isLive || isNext || isDone;
      });

      const upcomingMatches = queue.filter((m) => {
        const isLive = live?.id === m.id;
        const isNext = next?.id === m.id;
        const isDone = matchScores.has(m.id);
        return !isLive && !isNext && !isDone;
      });

      return { config, queue, live, next, activeMatches, upcomingMatches };
    });
  }, [gameConfig.courtConfigs, matches, currentMatches, nextMatches, matchScores]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Surface style={styles.liveStrip} elevation={0}>
        <View>
          <Text style={styles.liveStripLabel}>Live board</Text>
          <Text style={styles.liveStripCode}>{gameCode || 'SESSION'}</Text>
        </View>
        <View style={styles.liveStripMeta}>
          <Text style={styles.liveStripMetaText}>{players.length} players</Text>
          <Text style={styles.liveStripMetaText}>{gameConfig.courts} courts</Text>
          <Text style={styles.liveStripMetaText}>{matchScores.size} done</Text>
        </View>
      </Surface>

      <View style={styles.statsBar}>
        <View style={styles.statChip}><View style={[styles.dot, styles.dotGreen]} /><Text style={styles.statChipText}>Live: {counts.live}</Text></View>
        <View style={styles.statChip}><View style={[styles.dot, styles.dotBlue]} /><Text style={styles.statChipText}>Next: {counts.next}</Text></View>
        <View style={styles.statChip}><View style={[styles.dot, styles.dotGray]} /><Text style={styles.statChipText}>Done: {counts.done}</Text></View>
      </View>

      {courtData.map(({ config, queue, live, next, activeMatches, upcomingMatches }) => (
        <Surface key={config.courtNumber} style={styles.courtCard} elevation={0}>
          <View style={styles.courtHeader}>
            <View>
              <Text style={styles.courtTitle}>Court {config.courtNumber}</Text>
              <Text style={styles.courtSubtitle}>{config.type === 'singles' ? 'Singles' : 'Doubles'} rotation</Text>
            </View>
            <View style={styles.headerPills}>
              <View style={[styles.badge, styles.liveBadge]}>
                <Text style={styles.liveBadgeText}>{live ? 'Live match' : 'Waiting'}</Text>
              </View>
              {live && (
                <View style={styles.playingPill}>
                  <Text style={styles.playingPillText}>Playing</Text>
                </View>
              )}
              <View style={styles.smallMetaPill}>
                <Text style={styles.smallMetaPillText}>{queue.filter((m) => matchScores.has(m.id)).length} done</Text>
              </View>
            </View>
          </View>

          {queue.length === 0 ? (
            <Text style={styles.emptyText}>No schedule yet. Start the games from the Players tab first.</Text>
          ) : null}

          {/* Live + Next + Done matches — always visible */}
          {activeMatches.map((match) => {
            const score = draftScores[match.id] ?? {
              team1: match.score?.team1?.toString() ?? '',
              team2: match.score?.team2?.toString() ?? '',
            };
            const state: 'Live' | 'Next' | 'Later' | 'Done' = matchScores.has(match.id)
              ? 'Done'
              : live?.id === match.id
                ? 'Live'
                : next?.id === match.id
                  ? 'Next'
                  : 'Later';

            return (
              <View key={match.id} style={styles.matchQueueCard}>
                <View style={styles.matchQueueHeader}>
                  <View style={badgeStyle(state)}>
                    <Text style={badgeTextStyle(state)}>{state}</Text>
                  </View>
                  <Text style={styles.queueTimeLabel}>{match.clockStartTime ?? `${match.startTime} min`}</Text>
                </View>

                <View style={styles.teamBlock}>
                  <Text style={styles.teamName}>{teamLabel(match.team1)}</Text>
                  <TextInput
                    style={styles.scoreInput}
                    keyboardType="number-pad"
                    placeholder="0"
                    placeholderTextColor={theme.colors.textMuted}
                    value={score.team1}
                    onChangeText={(value) => updateDraft(match.id, 'team1', value)}
                  />
                </View>

                <View style={styles.vsDivider}><Text style={styles.vsText}>vs</Text></View>

                <View style={styles.teamBlock}>
                  <Text style={styles.teamName}>{teamLabel(match.team2)}</Text>
                  <TextInput
                    style={styles.scoreInput}
                    keyboardType="number-pad"
                    placeholder="0"
                    placeholderTextColor={theme.colors.textMuted}
                    value={score.team2}
                    onChangeText={(value) => updateDraft(match.id, 'team2', value)}
                  />
                </View>

                <TouchableOpacity activeOpacity={0.92} onPress={() => void confirmScore(match.id)}>
                  <LinearGradient colors={gradients.accent} style={styles.confirmButton}>
                    <Text style={styles.confirmButtonText}>Confirm & next</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            );
          })}

          {/* Upcoming matches — horizontal carousel */}
          {upcomingMatches.length > 0 && (
            <View style={styles.carouselSection}>
              <Text style={styles.carouselLabel}>Coming up · {upcomingMatches.length} matches</Text>
              <FlatList
                data={upcomingMatches}
                renderItem={renderMatchCard}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carouselContent}
                ItemSeparatorComponent={() => <View style={{ width: CARD_GAP }} />}
                snapToInterval={CARD_WIDTH * 0.78 + CARD_GAP}
                decelerationRate="fast"
                pagingEnabled={false}
              />
            </View>
          )}
        </Surface>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xxl, gap: theme.spacing.md },
  liveStrip: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  liveStripLabel: { color: theme.colors.textSecondary, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1.8, fontWeight: '700' },
  liveStripCode: { color: theme.colors.accent, fontSize: 24, fontWeight: '900', marginTop: 4 },
  liveStripMeta: { alignItems: 'flex-end', gap: 4 },
  liveStripMetaText: { color: theme.colors.textSecondary, fontSize: 13, fontWeight: '700' },
  statsBar: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    minHeight: 40,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  statChipText: { color: theme.colors.text, fontSize: 14, fontWeight: '800' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotGreen: { backgroundColor: theme.colors.accent },
  dotBlue: { backgroundColor: theme.colors.blueBadge },
  dotGray: { backgroundColor: theme.colors.textMuted },
  courtCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  courtHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: theme.spacing.sm },
  courtTitle: { color: theme.colors.text, fontSize: 22, fontWeight: '900' },
  courtSubtitle: { color: theme.colors.textSecondary, fontSize: 14, marginTop: 4 },
  headerPills: { alignItems: 'flex-end', gap: 8 },
  smallMetaPill: {
    minHeight: 28,
    paddingHorizontal: 12,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  smallMetaPillText: { color: theme.colors.textSecondary, fontSize: 12, fontWeight: '800' },
  matchQueueCard: {
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.surfaceSoft,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  matchQueueHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  badge: {
    minHeight: 28,
    paddingHorizontal: 12,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveBadge: { backgroundColor: theme.colors.accent },
  nextBadge: { backgroundColor: theme.colors.blueBadgeBg },
  laterBadge: { backgroundColor: theme.colors.surface },
  doneBadge: { backgroundColor: theme.colors.accentBg },
  liveBadgeText: { color: theme.colors.black, fontSize: 12, fontWeight: '900' },
  nextBadgeText: { color: '#93c5fd', fontSize: 12, fontWeight: '900' },
  laterBadgeText: { color: theme.colors.textSecondary, fontSize: 12, fontWeight: '900' },
  doneBadgeText: { color: theme.colors.accent, fontSize: 12, fontWeight: '900' },
  queueTimeLabel: { color: theme.colors.textMuted, fontSize: 12, fontWeight: '700' },
  teamBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    minHeight: 46,
  },
  teamName: { flex: 1, color: theme.colors.text, fontSize: 15, lineHeight: 21, fontWeight: '800' },
  scoreInput: {
    width: 62,
    height: 44,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.surface,
    textAlign: 'center',
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: '900',
  },
  vsDivider: { alignItems: 'center' },
  vsText: { color: theme.colors.textMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  confirmButton: {
    minHeight: 46,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonText: { color: theme.colors.black, fontSize: 14, fontWeight: '900' },
  emptyText: { color: theme.colors.textSecondary, fontSize: 14, lineHeight: 20 },
  playingPill: {
    minHeight: 24,
    paddingHorizontal: 10,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.accentBg,
    borderWidth: 1,
    borderColor: theme.colors.accent,
  },
  playingPillText: { color: theme.colors.accent, fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
  carouselSection: {
    marginTop: theme.spacing.sm,
  },
  carouselLabel: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: theme.spacing.sm,
  },
  carouselContent: {
    paddingRight: theme.spacing.md,
  },
  matchCard: {
    width: CARD_WIDTH * 0.78,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.surfaceSoft,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  badgeLater: {
    minHeight: 24,
    paddingHorizontal: 10,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  badgeLaterText: { color: theme.colors.textMuted, fontSize: 11, fontWeight: '900' },
});
