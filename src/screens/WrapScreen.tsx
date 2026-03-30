import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Surface, Text } from 'react-native-paper';

import { useGame } from '../context/GameContext';
import { theme } from '../theme';

const teamLabel = (team: string[]) => team.join(' · ');

export function WrapScreen() {
  const { standings, matches, matchScores, players } = useGame();

  const completedMatches = useMemo(
    () => [...matches].filter((match) => matchScores.has(match.id)).reverse(),
    [matchScores, matches],
  );
  const leader = standings[0];
  const totalPoints = Array.from(matchScores.values()).reduce((sum, score) => sum + score.team1 + score.team2, 0);
  const latest = completedMatches[0];
  const roomVibe = matchScores.size === 0 ? 'Quiet start.' : matchScores.size < 4 ? 'Still loose — one run flips it.' : 'Fully humming. Real club-night energy.';

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Surface style={styles.hero} elevation={0}>
        <View style={styles.heroHeader}>
          <View style={styles.crownWrap}>
            <MaterialCommunityIcons name="crown" size={22} color={theme.colors.lime} />
          </View>
          <View style={styles.heroCopy}>
            <Text style={styles.heroEyebrow}>Winner</Text>
            <Text style={styles.heroTitle}>{leader?.player ?? 'Finish a match to crown the board'}</Text>
            {leader ? <Text style={styles.heroMeta}>{leader.wins}-{leader.losses} · {Math.round(leader.winRate * 100)}% WR · {leader.differential >= 0 ? '+' : ''}{leader.differential} diff</Text> : null}
          </View>
        </View>

        <View style={styles.statsGrid}>
          {[
            { label: 'Completed', value: matchScores.size },
            { label: 'Players', value: players.length },
            { label: 'Points', value: totalPoints },
            { label: 'Latest', value: latest ? `Court ${latest.court}` : '—' },
          ].map((item) => (
            <View key={item.label} style={styles.statTile}>
              <Text style={styles.statTileLabel}>{item.label}</Text>
              <Text style={styles.statTileValue}>{item.value}</Text>
            </View>
          ))}
        </View>
      </Surface>

      <Surface style={styles.pulseCard} elevation={0}>
        <Text style={styles.sectionTitle}>Night pulse</Text>
        <View style={styles.pulseGrid}>
          <View style={styles.pulseTile}><Text style={styles.pulseLabel}>Leader</Text><Text style={styles.pulseValue}>{leader?.player ?? 'No winner yet'}</Text></View>
          <View style={styles.pulseTile}><Text style={styles.pulseLabel}>Recent match</Text><Text style={styles.pulseValue}>{latest ? `${teamLabel(latest.team1)} vs ${teamLabel(latest.team2)}` : 'No completed match yet.'}</Text></View>
          <View style={styles.pulseTile}><Text style={styles.pulseLabel}>Room vibe</Text><Text style={styles.pulseValue}>{roomVibe}</Text></View>
        </View>
      </Surface>

      <Surface style={styles.sectionCard} elevation={0}>
        <Text style={styles.sectionTitle}>Leaderboard</Text>
        <View style={styles.listColumn}>
          {standings.map((entry, index) => (
            <View key={entry.player} style={styles.rankRow}>
              <View style={styles.rankBadge}><Text style={styles.rankBadgeText}>{index + 1}</Text></View>
              <View style={styles.rankInfo}>
                <Text style={styles.rankName}>{entry.player}</Text>
                <Text style={styles.rankMeta}>{entry.wins}-{entry.losses} · {Math.round(entry.winRate * 100)}% WR · {entry.differential >= 0 ? '+' : ''}{entry.differential}</Text>
              </View>
            </View>
          ))}
          {standings.length === 0 ? <Text style={styles.emptyText}>Standings appear once scores land.</Text> : null}
        </View>
      </Surface>

      <Surface style={styles.sectionCard} elevation={0}>
        <Text style={styles.sectionTitle}>Completed matches</Text>
        <View style={styles.listColumn}>
          {completedMatches.map((match) => {
            const score = matchScores.get(match.id);
            if (!score) return null;
            return (
              <View key={match.id} style={styles.matchHistoryCard}>
                <Text style={styles.matchHistoryTitle}>Court {match.court} · {match.clockStartTime ?? `${match.startTime}m slot`}</Text>
                <Text style={styles.matchHistoryLine}>{teamLabel(match.team1)} — {score.team1}</Text>
                <Text style={styles.matchHistoryLine}>{teamLabel(match.team2)} — {score.team2}</Text>
              </View>
            );
          })}
          {completedMatches.length === 0 ? <Text style={styles.emptyText}>Completed matches will collect here.</Text> : null}
        </View>
      </Surface>

      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.actionButton}>
          <MaterialCommunityIcons name="share-variant-outline" size={18} color={theme.colors.text} />
          <Text style={styles.actionButtonText}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <MaterialCommunityIcons name="text-box-search-outline" size={18} color={theme.colors.text} />
          <Text style={styles.actionButtonText}>Recap</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.lg, gap: theme.spacing.lg },
  hero: { borderRadius: theme.radius.lg, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.outline, padding: theme.spacing.lg, gap: theme.spacing.lg },
  heroHeader: { flexDirection: 'row', gap: theme.spacing.md, alignItems: 'center' },
  crownWrap: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(132,204,22,0.12)', alignItems: 'center', justifyContent: 'center' },
  heroCopy: { flex: 1 },
  heroEyebrow: { color: theme.colors.textMuted, textTransform: 'uppercase', letterSpacing: 1.8, fontSize: 12 },
  heroTitle: { color: theme.colors.text, fontSize: 28, fontWeight: '900', marginTop: 4 },
  heroMeta: { color: theme.colors.textSecondary, fontSize: 14, marginTop: 6 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  statTile: { flexGrow: 1, minWidth: 140, borderRadius: theme.radius.md, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', padding: 16 },
  statTileLabel: { color: theme.colors.textMuted, fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.6 },
  statTileValue: { color: theme.colors.text, fontSize: 22, fontWeight: '900', marginTop: 8 },
  pulseCard: { borderRadius: theme.radius.lg, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.outline, padding: theme.spacing.lg, gap: theme.spacing.md },
  sectionTitle: { color: theme.colors.text, fontSize: 20, fontWeight: '900' },
  pulseGrid: { gap: theme.spacing.sm },
  pulseTile: { borderRadius: theme.radius.md, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', padding: 16 },
  pulseLabel: { color: theme.colors.textMuted, textTransform: 'uppercase', letterSpacing: 1.6, fontSize: 11 },
  pulseValue: { color: theme.colors.text, fontWeight: '700', marginTop: 8, lineHeight: 22 },
  sectionCard: { borderRadius: theme.radius.lg, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.outline, padding: theme.spacing.lg, gap: theme.spacing.md },
  listColumn: { gap: theme.spacing.sm },
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, borderRadius: theme.radius.md, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', padding: 14 },
  rankBadge: { width: 34, height: 34, borderRadius: 17, backgroundColor: theme.colors.lime, alignItems: 'center', justifyContent: 'center' },
  rankBadgeText: { color: '#04110a', fontWeight: '900' },
  rankInfo: { flex: 1 },
  rankName: { color: theme.colors.text, fontSize: 16, fontWeight: '800' },
  rankMeta: { color: theme.colors.textSecondary, marginTop: 4 },
  matchHistoryCard: { borderRadius: theme.radius.md, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', padding: 14, gap: 6 },
  matchHistoryTitle: { color: theme.colors.text, fontWeight: '800' },
  matchHistoryLine: { color: theme.colors.textSecondary },
  emptyText: { color: theme.colors.textSecondary, lineHeight: 22 },
  actionRow: { flexDirection: 'row', gap: theme.spacing.sm },
  actionButton: { flex: 1, minHeight: 50, borderRadius: theme.radius.pill, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.04)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  actionButtonText: { color: theme.colors.text, fontWeight: '800' },
});
