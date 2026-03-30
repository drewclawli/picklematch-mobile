import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Surface, Text } from 'react-native-paper';

import { useGame } from '../context/GameContext';
import { theme } from '../theme';

const teamLabel = (team: string[]) => team.join(' · ');

export function CourtsScreen() {
  const { gameConfig, matches, matchScores, currentMatches, nextMatches, setMatchScore } = useGame();
  const [draftScores, setDraftScores] = useState<Record<string, { team1: string; team2: string }>>({});

  const counts = useMemo(() => ({
    live: currentMatches.size,
    next: nextMatches.size,
    done: matchScores.size,
  }), [currentMatches.size, matchScores.size, nextMatches.size]);

  const updateDraft = (matchId: string, team: 'team1' | 'team2', value: string) => {
    setDraftScores((current) => ({
      ...current,
      [matchId]: { ...(current[matchId] ?? { team1: '', team2: '' }), [team]: value.replace(/[^0-9]/g, '').slice(0, 2) },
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
      <View style={styles.summaryRow}>
        {[
          { label: 'Live count', value: counts.live },
          { label: 'Next count', value: counts.next },
          { label: 'Done count', value: counts.done },
        ].map((item) => (
          <Surface key={item.label} style={styles.summaryCard} elevation={0}>
            <Text style={styles.summaryLabel}>{item.label}</Text>
            <Text style={styles.summaryValue}>{item.value}</Text>
          </Surface>
        ))}
      </View>

      {gameConfig.courtConfigs.map((config) => {
        const live = currentMatches.get(config.courtNumber);
        const next = nextMatches.get(config.courtNumber);
        const queue = matches.filter((match) => match.court === config.courtNumber);
        return (
          <Surface key={config.courtNumber} style={styles.courtBlock} elevation={0}>
            <View style={styles.courtHeader}>
              <View>
                <Text style={styles.courtEyebrow}>Court {config.courtNumber}</Text>
                <Text style={styles.courtTitle}>{config.type === 'singles' ? 'Singles lane' : 'Doubles lane'}</Text>
              </View>
              <View style={styles.statusChip}><Text style={styles.statusChipText}>{queue.filter((match) => matchScores.has(match.id)).length} final</Text></View>
            </View>

            <View style={styles.liveSection}>
              <View style={styles.matchCardLive}>
                <Text style={styles.matchLabel}>Live match</Text>
                <Text style={styles.matchTeams}>{live ? `${teamLabel(live.team1)} vs ${teamLabel(live.team2)}` : 'No active match yet.'}</Text>
              </View>
              <View style={styles.matchCardNext}>
                <Text style={styles.matchLabel}>Next match</Text>
                <Text style={styles.matchTeams}>{next ? `${teamLabel(next.team1)} vs ${teamLabel(next.team2)}` : 'Queue will appear after schedule generation.'}</Text>
              </View>
            </View>

            <View style={styles.queueSection}>
              <Text style={styles.queueTitle}>Upcoming queue</Text>
              {queue.slice(0, 4).map((match) => (
                <View key={match.id} style={styles.queueRow}>
                  <Text style={styles.queueRowText}>{teamLabel(match.team1)} vs {teamLabel(match.team2)}</Text>
                  <Text style={styles.queueRowTime}>{match.clockStartTime ?? `${match.startTime}m`}</Text>
                </View>
              ))}
            </View>

            {queue.map((match) => {
              const score = draftScores[match.id] ?? {
                team1: match.score?.team1?.toString() ?? '',
                team2: match.score?.team2?.toString() ?? '',
              };
              const stateLabel = matchScores.has(match.id)
                ? 'Final'
                : currentMatches.get(config.courtNumber)?.id === match.id
                  ? 'Live'
                  : nextMatches.get(config.courtNumber)?.id === match.id
                    ? 'Next'
                    : 'Later';
              return (
                <View key={match.id} style={styles.scoreCard}>
                  <View style={styles.scoreHeader}>
                    <Text style={styles.scoreTitle}>{teamLabel(match.team1)} vs {teamLabel(match.team2)}</Text>
                    <View style={styles.railBadge}><Text style={styles.railBadgeText}>{stateLabel}</Text></View>
                  </View>
                  <View style={styles.scoreInputs}>
                    <TextInput style={styles.scoreInput} keyboardType="number-pad" value={score.team1} onChangeText={(value) => updateDraft(match.id, 'team1', value)} placeholder="0" placeholderTextColor={theme.colors.textMuted} />
                    <TextInput style={styles.scoreInput} keyboardType="number-pad" value={score.team2} onChangeText={(value) => updateDraft(match.id, 'team2', value)} placeholder="0" placeholderTextColor={theme.colors.textMuted} />
                  </View>
                  <TouchableOpacity style={styles.confirmButton} onPress={() => void confirmScore(match.id)}>
                    <Text style={styles.confirmButtonText}>Confirm & next</Text>
                  </TouchableOpacity>
                </View>
              );
            })}

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rail}>
              {queue.map((match) => {
                const badge = matchScores.has(match.id)
                  ? 'Final'
                  : currentMatches.get(config.courtNumber)?.id === match.id
                    ? 'Live'
                    : nextMatches.get(config.courtNumber)?.id === match.id
                      ? 'Next'
                      : 'Later';
                return (
                  <View key={`${config.courtNumber}-${match.id}`} style={styles.railCard}>
                    <Text style={styles.railCardTitle}>{teamLabel(match.team1)}</Text>
                    <Text style={styles.railCardDivider}>vs</Text>
                    <Text style={styles.railCardTitle}>{teamLabel(match.team2)}</Text>
                    <View style={styles.railBadge}><Text style={styles.railBadgeText}>{badge}</Text></View>
                  </View>
                );
              })}
            </ScrollView>
          </Surface>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.lg, gap: theme.spacing.lg },
  summaryRow: { flexDirection: 'row', gap: theme.spacing.sm, flexWrap: 'wrap' },
  summaryCard: { flexGrow: 1, minWidth: 150, borderRadius: theme.radius.md, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.outline, padding: 16 },
  summaryLabel: { color: theme.colors.textMuted, fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.8 },
  summaryValue: { color: theme.colors.text, fontSize: 24, fontWeight: '900', marginTop: 8 },
  courtBlock: { borderRadius: theme.radius.lg, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.outline, padding: theme.spacing.lg, gap: theme.spacing.md },
  courtHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  courtEyebrow: { color: theme.colors.textMuted, fontSize: 12, letterSpacing: 1.8, textTransform: 'uppercase' },
  courtTitle: { color: theme.colors.text, fontSize: 24, fontWeight: '900', marginTop: 4 },
  statusChip: { borderRadius: theme.radius.pill, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: 'rgba(255,255,255,0.08)' },
  statusChipText: { color: theme.colors.text, fontWeight: '700' },
  liveSection: { gap: theme.spacing.sm },
  matchCardLive: { borderRadius: theme.radius.md, padding: 16, backgroundColor: 'rgba(16,185,129,0.16)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.28)' },
  matchCardNext: { borderRadius: theme.radius.md, padding: 16, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  matchLabel: { color: theme.colors.textMuted, textTransform: 'uppercase', letterSpacing: 1.8, fontSize: 11 },
  matchTeams: { color: theme.colors.text, fontSize: 16, fontWeight: '800', lineHeight: 24, marginTop: 8 },
  queueSection: { gap: 10 },
  queueTitle: { color: theme.colors.text, fontSize: 17, fontWeight: '800' },
  queueRow: { flexDirection: 'row', justifyContent: 'space-between', gap: theme.spacing.sm, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  queueRowText: { color: theme.colors.textSecondary, flex: 1 },
  queueRowTime: { color: theme.colors.textMuted, fontWeight: '700' },
  scoreCard: { borderRadius: theme.radius.md, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', padding: 16, gap: 12 },
  scoreHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: theme.spacing.sm, alignItems: 'center' },
  scoreTitle: { color: theme.colors.text, fontWeight: '800', flex: 1 },
  scoreInputs: { flexDirection: 'row', gap: theme.spacing.sm },
  scoreInput: { flex: 1, minHeight: 50, borderRadius: theme.radius.md, textAlign: 'center', color: theme.colors.text, fontWeight: '800', fontSize: 20, backgroundColor: 'rgba(9,14,26,0.88)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  confirmButton: { borderRadius: theme.radius.pill, backgroundColor: theme.colors.lime, minHeight: 46, alignItems: 'center', justifyContent: 'center' },
  confirmButtonText: { color: '#04110a', fontWeight: '900' },
  rail: { gap: theme.spacing.sm, paddingTop: theme.spacing.sm },
  railCard: { width: 180, borderRadius: theme.radius.md, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', padding: 14, gap: 6 },
  railCardTitle: { color: theme.colors.text, fontWeight: '700' },
  railCardDivider: { color: theme.colors.textMuted },
  railBadge: { alignSelf: 'flex-start', marginTop: 4, borderRadius: theme.radius.pill, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: 'rgba(132,204,22,0.12)' },
  railBadgeText: { color: theme.colors.lime, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1.2 },
});
