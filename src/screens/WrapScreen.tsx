import React, { useMemo } from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Surface, Text } from 'react-native-paper';

import { useGame } from '../context/GameContext';
import { theme } from '../theme';

const teamLabel = (team: string[]) => team.join(' · ');

export function WrapScreen({ navigation }: any) {
  const { standings, matches, matchScores, resetSession } = useGame();

  const completedMatches = useMemo(
    () => [...matches].filter((match) => matchScores.has(match.id)).reverse(),
    [matchScores, matches],
  );

  const csvText = useMemo(() => {
    const header = 'rank,player,wins,losses,pts_for,pts_against,diff';
    const rows = standings.map(
      (entry, index) =>
        `${index + 1},${entry.player},${entry.wins},${entry.losses},${entry.pointsFor},${entry.pointsAgainst},${entry.differential}`,
    );
    return [header, ...rows].join('\n');
  }, [standings]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Session Complete</Text>

      <Surface style={styles.card} elevation={0}>
        <Text style={styles.cardTitle}>Leaderboard</Text>

        <View style={styles.tableHeader}>
          <Text style={[styles.headerCell, styles.rankCol]}>Rank</Text>
          <Text style={[styles.headerCell, styles.playerCol]}>Player</Text>
          <Text style={styles.headerCell}>Wins</Text>
          <Text style={styles.headerCell}>Losses</Text>
          <Text style={styles.headerCell}>Pts For</Text>
          <Text style={styles.headerCell}>Pts Against</Text>
          <Text style={styles.headerCell}>+/-</Text>
        </View>

        {standings.map((entry, index) => (
          <View key={entry.player} style={[styles.tableRow, index % 2 === 1 && styles.tableRowAlt]}>
            <Text style={[styles.rowCell, styles.rankCol]}>{index + 1}</Text>
            <Text style={[styles.rowCell, styles.playerCol]} numberOfLines={1}>{entry.player}</Text>
            <Text style={styles.rowCell}>{entry.wins}</Text>
            <Text style={styles.rowCell}>{entry.losses}</Text>
            <Text style={styles.rowCell}>{entry.pointsFor}</Text>
            <Text style={styles.rowCell}>{entry.pointsAgainst}</Text>
            <Text style={[styles.rowCell, entry.differential >= 0 ? styles.positiveDiff : styles.negativeDiff]}>
              {entry.differential >= 0 ? '+' : ''}{entry.differential}
            </Text>
          </View>
        ))}

        {standings.length === 0 ? <Text style={styles.emptyText}>Leaderboard appears once scores are reported.</Text> : null}
      </Surface>

      <Surface style={styles.card} elevation={0}>
        <Text style={styles.cardTitle}>Score Summary</Text>
        <View style={styles.summaryList}>
          {completedMatches.map((match) => {
            const score = matchScores.get(match.id);
            if (!score) return null;
            const team1Won = score.team1 >= score.team2;
            const team2Won = score.team2 > score.team1;
            return (
              <View key={match.id} style={styles.summaryCard}>
                <Text style={styles.summaryMeta}>Court {match.court} · Match {match.id.replace(/[^0-9]/g, '').slice(-2) || match.id}</Text>
                <Text style={[styles.summaryTeam, team1Won && styles.summaryWinner]}>
                  {teamLabel(match.team1)} — {score.team1}
                </Text>
                <Text style={[styles.summaryTeam, team2Won && styles.summaryWinner]}>
                  {teamLabel(match.team2)} — {score.team2}
                </Text>
                <Text style={styles.reportedText}>✓ reported</Text>
              </View>
            );
          })}
          {completedMatches.length === 0 ? <Text style={styles.emptyText}>No scores reported yet.</Text> : null}
        </View>
      </Surface>

      <View style={styles.footerRow}>
        <TouchableOpacity activeOpacity={0.92} onPress={() => Alert.alert('CSV preview', csvText || 'No standings yet.') }>
          <LinearGradient colors={['#a3e635', '#34d399']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Export CSV</Text>
          </LinearGradient>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.resetButton}
          onPress={() => {
            resetSession();
            navigation.navigate('Setup');
          }}
        >
          <Text style={styles.resetButtonText}>Reset</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xxl, gap: theme.spacing.md },
  title: { color: theme.colors.text, fontSize: 30, lineHeight: 34, fontWeight: '900' },
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  cardTitle: { color: theme.colors.text, fontSize: 20, fontWeight: '800' },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 42,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.accent,
    paddingHorizontal: 8,
  },
  headerCell: {
    flex: 1,
    color: theme.colors.black,
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  rankCol: { flex: 0.7 },
  playerCol: { flex: 1.8 },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 42,
    borderRadius: theme.radius.md,
    paddingHorizontal: 8,
  },
  tableRowAlt: { backgroundColor: theme.colors.subtleBg },
  rowCell: { flex: 1, color: theme.colors.text, fontSize: 12, fontWeight: '700' },
  positiveDiff: { color: theme.colors.accent },
  negativeDiff: { color: theme.colors.danger },
  summaryList: { gap: theme.spacing.sm },
  summaryCard: {
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.subtleBg,
    padding: theme.spacing.md,
    gap: 6,
  },
  summaryMeta: { color: theme.colors.textMuted, fontSize: 12, fontWeight: '700' },
  summaryTeam: { color: theme.colors.text, fontSize: 14, lineHeight: 20, fontWeight: '700' },
  summaryWinner: { color: theme.colors.accent },
  reportedText: { color: theme.colors.accent, fontSize: 12, fontWeight: '800', marginTop: 2 },
  emptyText: { color: theme.colors.textSecondary, fontSize: 14, lineHeight: 20 },
  footerRow: { flexDirection: 'row', gap: theme.spacing.sm },
  primaryButton: {
    minHeight: 52,
    paddingHorizontal: 18,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.accent,
  },
  primaryButtonText: { color: theme.colors.black, fontSize: 15, fontWeight: '900' },
  resetButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.subtleBg,
  },
  resetButtonText: { color: theme.colors.text, fontSize: 15, fontWeight: '900' },
});
