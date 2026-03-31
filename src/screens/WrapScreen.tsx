import React, { useMemo } from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Surface, Text } from 'react-native-paper';

import { useGame } from '../context/GameContext';
import { gradients, theme } from '../theme';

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
      <Surface style={styles.heroCard} elevation={0}>
        <Text style={styles.heroEyebrow}>Wrap</Text>
        <Text style={styles.heroTitle}>Session Complete</Text>
        <Text style={styles.heroBody}>Final standings and reported scores from tonight&apos;s run.</Text>
      </Surface>

      <Surface style={styles.card} elevation={0}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardLabel}>Leaderboard</Text>
          <TouchableOpacity onPress={() => Alert.alert('CSV preview', csvText || 'No standings yet.') }>
            <Text style={styles.exportLink}>export csv</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tableHeader}>
          <Text style={[styles.headerCell, styles.rankCol]}>#</Text>
          <Text style={[styles.headerCell, styles.playerCol]}>Player</Text>
          <Text style={styles.headerCell}>W</Text>
          <Text style={styles.headerCell}>L</Text>
          <Text style={styles.headerCell}>PF</Text>
          <Text style={styles.headerCell}>PA</Text>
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
        <Text style={styles.cardLabel}>Score summary</Text>
        <View style={styles.summaryList}>
          {completedMatches.map((match) => {
            const score = matchScores.get(match.id);
            if (!score) return null;
            const team1Won = score.team1 >= score.team2;
            const team2Won = score.team2 > score.team1;
            return (
              <View key={match.id} style={styles.summaryCard}>
                <Text style={styles.summaryMeta}>Court {match.court} · {match.clockStartTime ?? `${match.startTime} min`}</Text>
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryTeam, team1Won && styles.summaryWinner]}>
                    {teamLabel(match.team1)} — {score.team1}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryTeam, team2Won && styles.summaryWinner]}>
                    {teamLabel(match.team2)} — {score.team2}
                  </Text>
                </View>
                <Text style={styles.reportedText}>✓ reported</Text>
              </View>
            );
          })}
          {completedMatches.length === 0 ? <Text style={styles.emptyText}>No scores reported yet.</Text> : null}
        </View>
      </Surface>

      <View style={styles.footerRow}>
        <TouchableOpacity activeOpacity={0.92} onPress={() => Alert.alert('CSV preview', csvText || 'No standings yet.') }>
          <LinearGradient colors={gradients.accent} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Export csv</Text>
          </LinearGradient>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.resetButton}
          onPress={() => {
            resetSession();
            navigation.navigate('Setup');
          }}
        >
          <Text style={styles.resetButtonText}>Reset session</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xxl, gap: theme.spacing.md },
  heroCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: 8,
  },
  heroEyebrow: { color: theme.colors.textSecondary, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1.8, fontWeight: '700' },
  heroTitle: { color: theme.colors.text, fontSize: 30, lineHeight: 34, fontWeight: '900' },
  heroBody: { color: theme.colors.textSecondary, fontSize: 15, lineHeight: 22 },
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardLabel: { color: theme.colors.textSecondary, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1.8, fontWeight: '700' },
  exportLink: { color: theme.colors.accent, fontSize: 13, fontWeight: '800' },
  tableHeader: { flexDirection: 'row', alignItems: 'center', paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: theme.colors.outline },
  headerCell: { flex: 0.75, color: theme.colors.textSecondary, fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  rankCol: { flex: 0.5 },
  playerCol: { flex: 2.1 },
  tableRow: { flexDirection: 'row', alignItems: 'center', minHeight: 40, borderRadius: 8, paddingVertical: 6 },
  tableRowAlt: { backgroundColor: theme.colors.surfaceSoft },
  rowCell: { flex: 0.75, color: theme.colors.text, fontSize: 13, fontWeight: '700' },
  positiveDiff: { color: theme.colors.accent },
  negativeDiff: { color: '#fca5a5' },
  summaryList: { gap: theme.spacing.sm },
  summaryCard: {
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.surfaceSoft,
    padding: theme.spacing.md,
    gap: 8,
  },
  summaryMeta: { color: theme.colors.textMuted, fontSize: 12, fontWeight: '700' },
  summaryRow: { flexDirection: 'row', alignItems: 'center' },
  summaryTeam: { color: theme.colors.text, fontSize: 14, lineHeight: 20, fontWeight: '700' },
  summaryWinner: { color: theme.colors.accent },
  reportedText: { color: theme.colors.accent, fontSize: 12, fontWeight: '800' },
  emptyText: { color: theme.colors.textSecondary, fontSize: 14, lineHeight: 20 },
  footerRow: { flexDirection: 'row', gap: theme.spacing.sm },
  primaryButton: {
    minHeight: 52,
    paddingHorizontal: 18,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: { color: theme.colors.black, fontSize: 15, fontWeight: '900' },
  resetButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.42)',
    backgroundColor: theme.colors.dangerBg,
  },
  resetButtonText: { color: '#fca5a5', fontSize: 15, fontWeight: '900' },
});
