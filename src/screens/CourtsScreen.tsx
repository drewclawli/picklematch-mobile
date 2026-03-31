import React, { useCallback, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Surface, Text } from 'react-native-paper';

import { useGame } from '../context/GameContext';
import { gradients, theme } from '../theme';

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
      {/* Header info strip — matches web */}
      <Surface style={styles.headerStrip} elevation={0}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerLabel}>Courts</Text>
          <Text style={styles.headerCode}>{gameCode || 'SESSION'}</Text>
          <Text style={styles.headerMeta}>{players.length} players</Text>
          <Text style={styles.headerMeta}>{matchScores.size} done</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerBtn}>
            <Text style={styles.headerBtnText}>Share</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtnPrimary}>
            <Text style={styles.headerBtnPrimaryText}>I'm playing</Text>
          </TouchableOpacity>
        </View>
      </Surface>

      {/* Stats bar — horizontal, matching web */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Live</Text>
          <Text style={styles.statValueGreen}>{counts.live}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Next</Text>
          <Text style={styles.statValueBlue}>{counts.next}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Done</Text>
          <Text style={styles.statValueGray}>{counts.done}</Text>
        </View>
      </View>

      {/* Court cards — vertical list matching web layout */}
      {gameConfig.courtConfigs.map((config) => {
        const courtNumber = config.courtNumber;
        const queue = matches.filter((m) => m.court === courtNumber);
        const live = currentMatches.get(courtNumber);
        const next = nextMatches.get(courtNumber);
        const doneCount = queue.filter((m) => matchScores.has(m.id)).length;

        return (
          <Surface key={courtNumber} style={styles.courtCard} elevation={0}>
            {/* Court header — matches web: title + "Live match" + done count + "Playing" pill */}
            <View style={styles.courtHeader}>
              <View>
                <Text style={styles.courtTitle}>Court {courtNumber}</Text>
                <Text style={styles.courtSubtitle}>Live match</Text>
              </View>
              <View style={styles.courtHeaderRight}>
                <Text style={styles.courtDone}>{doneCount} done</Text>
                {live && (
                  <View style={styles.playingPill}>
                    <Text style={styles.playingPillText}>Playing</Text>
                  </View>
                )}
              </View>
            </View>

            {queue.length === 0 ? (
              <Text style={styles.emptyText}>No schedule yet. Start the games from the Players tab first.</Text>
            ) : null}

            {/* Live match score entry — shown at top of court, matching web */}
            {live && (() => {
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
                  <TouchableOpacity activeOpacity={0.92} onPress={() => void confirmScore(live.id)}>
                    <LinearGradient colors={gradients.accent} style={styles.confirmButton}>
                      <Text style={styles.confirmButtonText}>Confirm & next</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              );
            })()}

            {/* Match queue — vertical scrollable list, matching web */}
            <View style={styles.queueList}>
              {queue.map((match) => {
                const isLive = live?.id === match.id;
                const isNext = next?.id === match.id;
                const isDone = matchScores.has(match.id);

                let badgeLabel: string;
                let statusText: string;
                let badgeStyle: ViewStyle;
                let badgeTextStyle: any;

                if (isDone) {
                  badgeLabel = 'Done';
                  statusText = 'Completed';
                  badgeStyle = styles.badgeDone;
                  badgeTextStyle = styles.badgeDoneText;
                } else if (isLive) {
                  badgeLabel = 'Live';
                  statusText = 'Playing now';
                  badgeStyle = styles.badgeLive;
                  badgeTextStyle = styles.badgeLiveText;
                } else if (isNext) {
                  badgeLabel = 'Next';
                  statusText = 'Up next';
                  badgeStyle = styles.badgeNext;
                  badgeTextStyle = styles.badgeNextText;
                } else {
                  badgeLabel = 'Later';
                  statusText = 'Scheduled';
                  badgeStyle = styles.badgeLater;
                  badgeTextStyle = styles.badgeLaterText;
                }

                return (
                  <View key={match.id} style={styles.queueItem}>
                    <View style={styles.queueItemHeader}>
                      <View style={[styles.queueBadge, badgeStyle]}>
                        <Text style={badgeTextStyle}>{badgeLabel}</Text>
                      </View>
                      <Text style={styles.queueMatchId}>
                        C{courtNumber}-{match.id.replace(/[^0-9]/g, '').slice(-2) || match.id}
                      </Text>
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

import type { ViewStyle } from 'react-native';

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xxl, gap: theme.spacing.md },

  // Header strip — matches web "Courts | code | players | done" + Share/I'm playing
  headerStrip: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  headerLeft: { gap: 2 },
  headerLabel: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1.8,
    fontWeight: '700',
  },
  headerCode: { color: theme.colors.accent, fontSize: 28, fontWeight: '900', marginTop: 2 },
  headerMeta: { color: theme.colors.textSecondary, fontSize: 13, fontWeight: '600' },
  headerActions: { flexDirection: 'row', gap: theme.spacing.sm },
  headerBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
  },
  headerBtnText: { color: theme.colors.text, fontSize: 14, fontWeight: '800' },
  headerBtnPrimary: {
    flex: 1,
    minHeight: 44,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.accent,
  },
  headerBtnPrimaryText: { color: theme.colors.black, fontSize: 14, fontWeight: '900' },

  // Stats bar — horizontal, matching web
  statsBar: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statLabel: {
    color: theme.colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  statValueGreen: { color: theme.colors.accent, fontSize: 20, fontWeight: '900' },
  statValueBlue: { color: '#93c5fd', fontSize: 20, fontWeight: '900' },
  statValueGray: { color: theme.colors.textMuted, fontSize: 20, fontWeight: '900' },

  // Court card
  courtCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.lg,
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
  playingPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.accent,
  },
  playingPillText: { color: theme.colors.black, fontSize: 11, fontWeight: '900', textTransform: 'uppercase' },

  // Score entry block — matches web score input area
  scoreEntry: {
    backgroundColor: theme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.md,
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
    marginTop: 4,
  },
  confirmButtonText: { color: theme.colors.black, fontSize: 14, fontWeight: '900' },

  // Match queue list — vertical, matching web
  queueList: { gap: 1 },
  queueItem: {
    backgroundColor: theme.colors.surfaceSoft,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    padding: theme.spacing.md,
    gap: 4,
  },
  queueItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  queueBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: theme.radius.pill,
  },
  badgeLive: { backgroundColor: theme.colors.accent },
  badgeLiveText: { color: theme.colors.black, fontSize: 11, fontWeight: '900' },
  badgeNext: { backgroundColor: 'rgba(59,130,246,0.15)' },
  badgeNextText: { color: '#93c5fd', fontSize: 11, fontWeight: '900' },
  badgeLater: { backgroundColor: theme.colors.surface },
  badgeLaterText: { color: theme.colors.textSecondary, fontSize: 11, fontWeight: '900' },
  badgeDone: { backgroundColor: theme.colors.accentBg },
  badgeDoneText: { color: theme.colors.accent, fontSize: 11, fontWeight: '900' },
  queueMatchId: { color: theme.colors.textMuted, fontSize: 12, fontWeight: '700' },
  queueTeam: { color: theme.colors.text, fontSize: 15, fontWeight: '700' },
  queueStatus: { color: theme.colors.textSecondary, fontSize: 12, fontWeight: '600', marginTop: 2 },

  // Empty state
  emptyText: { color: theme.colors.textSecondary, fontSize: 14, lineHeight: 20 },
});
