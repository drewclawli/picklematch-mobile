import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { Surface, Text } from 'react-native-paper';

import { useGame } from '../context/GameContext';
import { theme } from '../theme';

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

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Surface style={styles.headerStrip} elevation={0}>
        <View style={styles.headerTopRow}>
          <View style={styles.codeBlock}>
            <Text style={styles.codeLabel}>Game code</Text>
            <Text style={styles.codeValue}>{gameCode || 'SESSION'}</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.shareButton}>
              <Text style={styles.shareButtonText}>Share</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.playingButton}>
              <Text style={styles.playingButtonText}>I&apos;m playing</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.headerMeta}>{players.length} players live in this session</Text>
      </Surface>

      <Surface style={styles.statsBar} elevation={0}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Live:</Text>
          <Text style={styles.statValue}>{counts.live}</Text>
        </View>
        <Text style={styles.statDivider}>|</Text>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Next:</Text>
          <Text style={styles.statValue}>{counts.next}</Text>
        </View>
        <Text style={styles.statDivider}>|</Text>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Done:</Text>
          <Text style={styles.statValue}>{counts.done}</Text>
        </View>
      </Surface>

      {gameConfig.courtConfigs.map((config) => {
        const courtNumber = config.courtNumber;
        const queue = matches.filter((m) => m.court === courtNumber);
        const live = currentMatches.get(courtNumber);
        const next = nextMatches.get(courtNumber);
        const doneCount = queue.filter((m) => matchScores.has(m.id)).length;

        return (
          <Surface key={courtNumber} style={styles.courtCard} elevation={0}>
            <View style={styles.courtHeader}>
              <View>
                <Text style={styles.courtTitle}>Court {courtNumber}</Text>
                <Text style={styles.courtSubtitle}>{live ? 'Live match' : 'Ready for next match'}</Text>
              </View>
              <View style={styles.courtHeaderRight}>
                <Text style={styles.courtDone}>{doneCount} done</Text>
                <View style={[styles.statusPill, live ? styles.statusPillLive : styles.statusPillIdle]}>
                  <Text style={[styles.statusPillText, live ? styles.statusPillTextLive : styles.statusPillTextIdle]}>
                    {live ? 'Playing' : 'Waiting'}
                  </Text>
                </View>
              </View>
            </View>

            {live ? (() => {
              const score = draftScores[live.id] ?? {
                team1: live.score?.team1?.toString() ?? '',
                team2: live.score?.team2?.toString() ?? '',
              };
              return (
                <View style={styles.scoreEntry}>
                  <View style={styles.scoreRow}>
                    <Text style={styles.scoreTeamName}>{teamLabel(live.team1)}</Text>
                    <TextInput
                      style={styles.scoreInput}
                      keyboardType="number-pad"
                      placeholder="0"
                      placeholderTextColor={theme.colors.textMuted}
                      value={score.team1}
                      onChangeText={(value) => updateDraft(live.id, 'team1', value)}
                    />
                  </View>
                  <View style={styles.scoreRow}>
                    <Text style={styles.scoreTeamName}>{teamLabel(live.team2)}</Text>
                    <TextInput
                      style={styles.scoreInput}
                      keyboardType="number-pad"
                      placeholder="0"
                      placeholderTextColor={theme.colors.textMuted}
                      value={score.team2}
                      onChangeText={(value) => updateDraft(live.id, 'team2', value)}
                    />
                  </View>
                  <TouchableOpacity activeOpacity={0.92} style={styles.confirmButton} onPress={() => void confirmScore(live.id)}>
                    <Text style={styles.confirmButtonText}>Confirm & next</Text>
                  </TouchableOpacity>
                </View>
              );
            })() : null}

            {!live && queue.length === 0 ? (
              <Text style={styles.emptyText}>No schedule yet. Start the session from the Players tab first.</Text>
            ) : null}

            <View style={styles.queueList}>
              {queue.map((match) => {
                const isLive = live?.id === match.id;
                const isNext = next?.id === match.id;
                const isDone = matchScores.has(match.id);

                let badgeStyle = styles.badgeLater;
                let badgeTextStyle = styles.badgeLaterText;
                let badgeLabel = 'Later';
                let statusText = 'Scheduled';

                if (isLive) {
                  badgeStyle = styles.badgeLive;
                  badgeTextStyle = styles.badgeLiveText;
                  badgeLabel = 'Live';
                  statusText = 'Playing now';
                } else if (isNext) {
                  badgeStyle = styles.badgeNext;
                  badgeTextStyle = styles.badgeNextText;
                  badgeLabel = 'Next';
                  statusText = 'Up next';
                } else if (isDone) {
                  badgeStyle = styles.badgeDone;
                  badgeTextStyle = styles.badgeDoneText;
                  badgeLabel = 'Done';
                  statusText = 'Reported';
                }

                return (
                  <View key={match.id} style={styles.queueItem}>
                    <View style={styles.queueTopRow}>
                      <View style={[styles.queueBadge, badgeStyle]}>
                        <Text style={badgeTextStyle}>{badgeLabel}</Text>
                      </View>
                      <Text style={styles.queueMatchId}>Match {match.id.replace(/[^0-9]/g, '').slice(-2) || match.id}</Text>
                    </View>
                    <Text style={styles.queueTeam}>{teamLabel(match.team1)}</Text>
                    <Text style={styles.queueTeam}>{teamLabel(match.team2)}</Text>
                    <Text style={styles.queueStatus}>{statusText}</Text>
                  </View>
                );
              })}
            </View>
          </Surface>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xxl, gap: theme.spacing.md },
  headerStrip: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  codeBlock: { flex: 1, gap: 4 },
  codeLabel: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1.6,
    fontWeight: '700',
  },
  codeValue: { color: theme.colors.accent, fontSize: 28, fontWeight: '900' },
  headerActions: { flexDirection: 'row', gap: theme.spacing.sm },
  shareButton: {
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.subtleBg,
  },
  shareButtonText: { color: theme.colors.text, fontSize: 14, fontWeight: '800' },
  playingButton: {
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.accent,
  },
  playingButtonText: { color: theme.colors.black, fontSize: 14, fontWeight: '900' },
  headerMeta: { color: theme.colors.textSecondary, fontSize: 13, fontWeight: '600' },
  statsBar: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.lg,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statLabel: { color: theme.colors.textSecondary, fontSize: 15, fontWeight: '700' },
  statValue: { color: theme.colors.accent, fontSize: 18, fontWeight: '900' },
  statDivider: { color: theme.colors.textMuted, fontSize: 16, fontWeight: '700' },
  courtCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  courtHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  courtTitle: { color: theme.colors.text, fontSize: 22, fontWeight: '900' },
  courtSubtitle: { color: theme.colors.textSecondary, fontSize: 14, marginTop: 2, fontWeight: '600' },
  courtHeaderRight: { alignItems: 'flex-end', gap: 6 },
  courtDone: { color: theme.colors.textSecondary, fontSize: 13, fontWeight: '700' },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: theme.radius.pill,
  },
  statusPillLive: { backgroundColor: theme.colors.liveGreen },
  statusPillIdle: { backgroundColor: theme.colors.subtleBg, borderWidth: 1, borderColor: theme.colors.outline },
  statusPillText: { fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },
  statusPillTextLive: { color: theme.colors.black },
  statusPillTextIdle: { color: theme.colors.textSecondary },
  scoreEntry: {
    backgroundColor: theme.colors.subtleBg,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    minHeight: 46,
  },
  scoreTeamName: { flex: 1, color: theme.colors.text, fontSize: 15, fontWeight: '800' },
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
  confirmButton: {
    minHeight: 46,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.accent,
    marginTop: 4,
  },
  confirmButtonText: { color: theme.colors.black, fontSize: 14, fontWeight: '900' },
  queueList: { gap: theme.spacing.sm },
  queueItem: {
    backgroundColor: theme.colors.subtleBg,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    padding: theme.spacing.md,
    gap: 4,
  },
  queueTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  queueBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
  },
  badgeLive: { backgroundColor: theme.colors.liveGreen },
  badgeLiveText: { color: theme.colors.black, fontSize: 11, fontWeight: '900' },
  badgeNext: { backgroundColor: theme.colors.blueBadgeBg },
  badgeNextText: { color: theme.colors.blueBadge, fontSize: 11, fontWeight: '900' },
  badgeLater: { backgroundColor: theme.colors.surfaceStrong },
  badgeLaterText: { color: theme.colors.textSecondary, fontSize: 11, fontWeight: '900' },
  badgeDone: { backgroundColor: theme.colors.accentBgStrong },
  badgeDoneText: { color: theme.colors.accent, fontSize: 11, fontWeight: '900' },
  queueMatchId: { color: theme.colors.textMuted, fontSize: 12, fontWeight: '700' },
  queueTeam: { color: theme.colors.text, fontSize: 15, fontWeight: '700' },
  queueStatus: { color: theme.colors.textSecondary, fontSize: 12, fontWeight: '600', marginTop: 2 },
  emptyText: { color: theme.colors.textSecondary, fontSize: 14, lineHeight: 20 },
});
