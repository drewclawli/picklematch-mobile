import React, { useMemo, useState } from 'react';
import { Alert, FlatList, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from 'react-native-paper';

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
      <View style={styles.headerStrip}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerIdentity}>
            <View style={styles.logoBox}>
              <Text style={styles.logoText}>PM</Text>
            </View>
            <View style={styles.codeBlock}>
              <Text style={styles.codeLabel}>Game code</Text>
              <Text style={styles.headerTitle}>Live courts</Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.shareButton} activeOpacity={0.92}>
              <Text style={styles.shareButtonText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.sessionInfoCard}>
          <View style={styles.sessionInfoTop}>
            <LinearGradient colors={['#a3e635', '#34d399']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.liveBadge}>
              <Text style={styles.liveBadgeText}>Live</Text>
            </LinearGradient>
            <View style={styles.metaPill}>
              <Text style={styles.metaPillText}>{players.length} players</Text>
            </View>
            <View style={styles.metaPill}>
              <Text style={styles.metaPillText}>{gameCode || 'SESSION'}</Text>
            </View>
          </View>

          <View style={styles.sessionActionRow}>
            <TouchableOpacity style={styles.secondaryActionButton} activeOpacity={0.92}>
              <Text style={styles.secondaryActionText}>Feedback</Text>
            </TouchableOpacity>
            <LinearGradient colors={['#a3e635', '#34d399']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.primaryActionButton}>
              <Text style={styles.primaryActionText}>I&apos;m playing</Text>
            </LinearGradient>
          </View>
        </View>
      </View>

      <View style={styles.statsRow}>
        <LinearGradient colors={['rgba(15,23,42,0.88)', 'rgba(2,6,23,0.78)']} style={styles.statCard}>
          <Text style={styles.statLabel}>Live</Text>
          <Text style={styles.statValue}>{counts.live}</Text>
        </LinearGradient>
        <LinearGradient colors={['rgba(15,23,42,0.88)', 'rgba(2,6,23,0.78)']} style={styles.statCard}>
          <Text style={styles.statLabel}>Next</Text>
          <Text style={styles.statValue}>{counts.next}</Text>
        </LinearGradient>
        <LinearGradient colors={['rgba(15,23,42,0.92)', 'rgba(6,78,59,0.3)']} style={styles.statCard}>
          <Text style={styles.statLabel}>Done</Text>
          <Text style={styles.statValue}>{counts.done}</Text>
        </LinearGradient>
      </View>

      {gameConfig.courtConfigs.map((config) => {
        const courtNumber = config.courtNumber;
        const queue = matches.filter((m) => m.court === courtNumber);
        const live = currentMatches.get(courtNumber);
        const next = nextMatches.get(courtNumber);
        const doneCount = queue.filter((m) => matchScores.has(m.id)).length;

        return (
          <LinearGradient
            key={courtNumber}
            colors={['rgba(15,23,42,0.92)', 'rgba(15,23,42,0.90)', 'rgba(2,6,23,0.85)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.courtCard}
          >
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
                <LinearGradient
                  colors={['rgba(15,23,42,0.96)', 'rgba(17,94,89,0.9)', 'rgba(15,23,42,0.98)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.scoreEntry}
                >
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
                    <LinearGradient colors={['#a3e635', '#34d399']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.confirmButton}>
                      <Text style={styles.confirmButtonText}>Confirm & next</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </LinearGradient>
              );
            })() : null}

            {!live && queue.length === 0 ? (
              <Text style={styles.emptyText}>No schedule yet. Start the session from the Players tab first.</Text>
            ) : null}

            <FlatList
              data={queue}
              keyExtractor={(match) => match.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.queueList}
              renderItem={({ item: match }) => {
                const isLive = live?.id === match.id;
                const isNext = next?.id === match.id;
                const isDone = matchScores.has(match.id);

                return (
                  <View
                    style={[
                      styles.queueItem,
                      isLive && styles.queueItemLive,
                      isNext && styles.queueItemNext,
                      !isLive && !isNext && styles.queueItemLater,
                      isDone && !isLive && !isNext && styles.queueItemDone,
                    ]}
                  >
                    <View style={styles.queueTopRow}>
                      <View style={[styles.queueBadge, isLive ? styles.badgeLive : isNext ? styles.badgeNext : isDone ? styles.badgeDone : styles.badgeLater]}>
                        <Text style={[styles.queueBadgeText, isLive ? styles.badgeLiveText : isNext ? styles.badgeNextText : isDone ? styles.badgeDoneText : styles.badgeLaterText]}>
                          {isLive ? 'Live' : isNext ? 'Next' : isDone ? 'Done' : 'Later'}
                        </Text>
                      </View>
                      <Text style={styles.queueMatchId}>#{match.id.replace(/[^0-9]/g, '').slice(-2) || match.id}</Text>
                    </View>
                    <Text style={styles.queueTeam} numberOfLines={2}>{teamLabel(match.team1)}</Text>
                    <Text style={styles.queueTeam} numberOfLines={2}>{teamLabel(match.team2)}</Text>
                    <Text style={styles.queueStatus}>{isLive ? 'Playing now' : isNext ? 'Up next' : isDone ? 'Reported' : 'Scheduled'}</Text>
                  </View>
                );
              }}
              ListEmptyComponent={<Text style={styles.emptyText}>No matches scheduled for this court yet.</Text>}
            />
          </LinearGradient>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xxl, gap: theme.spacing.md },
  headerStrip: { gap: 12 },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  headerIdentity: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  logoBox: {
    width: 40,
    height: 40,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { color: theme.colors.text, fontSize: 12, fontWeight: '700' },
  codeBlock: { gap: 2 },
  codeLabel: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1.8,
    fontWeight: '600',
  },
  headerTitle: { color: theme.colors.text, fontSize: 16, fontWeight: '600' },
  headerActions: { flexDirection: 'row', gap: 8 },
  shareButton: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareButtonText: { color: theme.colors.text, fontSize: 14, fontWeight: '600' },
  sessionInfoCard: {
    borderRadius: 22,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    backgroundColor: 'rgba(2,6,23,0.8)',
    padding: 12,
    gap: 12,
  },
  sessionInfoTop: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  liveBadge: {
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  liveBadgeText: { color: '#020617', fontSize: 11, fontWeight: '600' },
  metaPill: {
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  metaPillText: { color: 'rgba(255,255,255,0.75)', fontSize: 13, fontWeight: '500' },
  sessionActionRow: { flexDirection: 'row', gap: 8 },
  secondaryActionButton: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryActionText: { color: theme.colors.text, fontSize: 14, fontWeight: '600' },
  primaryActionButton: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryActionText: { color: '#020617', fontSize: 14, fontWeight: '600' },
  statsRow: { flexDirection: 'row', gap: 8 },
  statCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 12,
    alignItems: 'center',
  },
  statLabel: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1.8,
    fontWeight: '600',
  },
  statValue: { marginTop: 4, color: theme.colors.text, fontSize: 20, fontWeight: '600' },
  courtCard: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 16,
    gap: 16,
  },
  courtHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  courtTitle: { color: theme.colors.text, fontSize: 20, fontWeight: '600' },
  courtSubtitle: { color: 'rgba(255,255,255,0.75)', fontSize: 14, marginTop: 2 },
  courtHeaderRight: { alignItems: 'flex-end', gap: 6 },
  courtDone: { color: 'rgba(255,255,255,0.75)', fontSize: 13, fontWeight: '600' },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
  },
  statusPillLive: { backgroundColor: 'rgba(110,231,183,0.1)', borderWidth: 1, borderColor: 'rgba(110,231,183,0.25)' },
  statusPillIdle: { backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  statusPillText: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase' },
  statusPillTextLive: { color: '#bef264' },
  statusPillTextIdle: { color: 'rgba(255,255,255,0.75)' },
  scoreEntry: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 16,
    gap: 12,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    minHeight: 46,
  },
  scoreTeamName: { flex: 1, color: theme.colors.text, fontSize: 15, fontWeight: '600' },
  scoreInput: {
    width: 62,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(2,6,23,0.45)',
    textAlign: 'center',
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: '600',
  },
  confirmButton: {
    width: '100%',
    height: 44,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  confirmButtonText: { color: '#020617', fontSize: 16, fontWeight: '600' },
  queueList: { gap: 8, paddingBottom: 4 },
  queueItem: {
    width: 160,
    borderRadius: 16,
    padding: 10,
    gap: 6,
    borderWidth: 1,
  },
  queueItemLive: {
    backgroundColor: 'rgba(110,231,183,0.1)',
    borderColor: 'rgba(110,231,183,0.25)',
  },
  queueItemNext: {
    backgroundColor: 'rgba(252,211,77,0.1)',
    borderColor: 'rgba(252,211,77,0.25)',
  },
  queueItemLater: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: 'rgba(255,255,255,0.08)',
  },
  queueItemDone: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: 'rgba(255,255,255,0.08)',
  },
  queueTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  queueBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  queueBadgeText: { fontSize: 11, fontWeight: '600' },
  badgeLive: { backgroundColor: 'rgba(110,231,183,0.16)' },
  badgeLiveText: { color: '#bef264' },
  badgeNext: { backgroundColor: 'rgba(252,211,77,0.16)' },
  badgeNextText: { color: '#fcd34d' },
  badgeLater: { backgroundColor: 'rgba(255,255,255,0.08)' },
  badgeLaterText: { color: 'rgba(255,255,255,0.75)' },
  badgeDone: { backgroundColor: 'rgba(163,230,53,0.16)' },
  badgeDoneText: { color: '#bef264' },
  queueMatchId: { color: 'rgba(255,255,255,0.45)', fontSize: 12, fontWeight: '600' },
  queueTeam: { color: theme.colors.text, fontSize: 14, lineHeight: 20, fontWeight: '600' },
  queueStatus: { color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 4 },
  emptyText: { color: 'rgba(255,255,255,0.75)', fontSize: 14, lineHeight: 20 },
});
