import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Button, Surface, Text } from 'react-native-paper';
import { useGame } from '../context/GameContext';
import { gradients, theme } from '../theme';

const TOTAL_OPTIONS = [30, 45, 60, 90, 120] as const;
const DURATION_OPTIONS = [5, 10, 15] as const;

const INFO_CARDS = [
  {
    title: 'Live rules',
    icon: 'flash-outline',
    body: 'Rotations stay fair, bench pressure stays low, and active courts keep moving with the shared scheduler.',
  },
  {
    title: 'Sharing',
    icon: 'share-variant-outline',
    body: 'Every session can be joined with a room code so players and co-hosts always see the same board.',
  },
] as const;

export function SetupScreen({ navigation }: any) {
  const { width } = useWindowDimensions();
  const { gameConfig, updateConfig } = useGame();
  const isTablet = width >= 900;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, isTablet && styles.contentTablet]}>
      <View style={styles.mainColumn}>
        <Text style={styles.eyebrow}>SESSION SETUP</Text>
        <Text style={styles.title}>Dial in tonight&apos;s run.</Text>
        <Text style={styles.subtitle}>Choose court timing, total session length, and whether each court runs singles or doubles.</Text>

        <Surface style={styles.card} elevation={0}>
          <Text style={styles.sectionTitle}>Game duration</Text>
          <View style={styles.optionRow}>
            {DURATION_OPTIONS.map((duration) => {
              const active = gameConfig.gameDuration === duration;
              return (
                <TouchableOpacity key={duration} style={[styles.radioCard, active && styles.radioCardActive]} onPress={() => void updateConfig({ gameDuration: duration })}>
                  <View style={[styles.radioDot, active && styles.radioDotActive]} />
                  <Text style={styles.radioLabel}>{duration} min</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionTitle}>Total play time</Text>
          <View style={styles.optionGrid}>
            {TOTAL_OPTIONS.map((minutes) => {
              const active = gameConfig.totalTime === minutes;
              return (
                <TouchableOpacity key={minutes} style={[styles.pillOption, active && styles.pillOptionActive]} onPress={() => void updateConfig({ totalTime: minutes })}>
                  <Text style={[styles.pillLabel, active && styles.pillLabelActive]}>{minutes} min</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionTitle}>Number of courts</Text>
          <View style={styles.optionRow}>
            {[1, 2].map((courtCount) => {
              const active = gameConfig.courts === courtCount;
              return (
                <TouchableOpacity
                  key={courtCount}
                  style={[styles.courtCard, active && styles.courtCardActive]}
                  onPress={() => void updateConfig({
                    courts: courtCount as 1 | 2,
                    courtConfigs: Array.from({ length: courtCount }, (_, index) => gameConfig.courtConfigs[index] ?? ({ courtNumber: index + 1, type: 'doubles' as const })),
                  })}
                >
                  <MaterialCommunityIcons name="tennis-ball" size={20} color={active ? '#04110a' : theme.colors.text} />
                  <Text style={[styles.courtLabel, active && styles.courtLabelActive]}>{courtCount} {courtCount === 1 ? 'court' : 'courts'}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionTitle}>Court format</Text>
          <View style={styles.courtConfigColumn}>
            {gameConfig.courtConfigs.map((config) => (
              <View key={config.courtNumber} style={styles.courtConfigCard}>
                <View>
                  <Text style={styles.courtConfigLabel}>Court {config.courtNumber}</Text>
                  <Text style={styles.courtConfigBody}>Switch between singles and doubles rotation for this court.</Text>
                </View>
                <View style={styles.toggleWrap}>
                  {(['doubles', 'singles'] as const).map((type) => {
                    const active = config.type === type;
                    return (
                      <TouchableOpacity
                        key={type}
                        style={[styles.toggleChip, active && styles.toggleChipActive]}
                        onPress={() => void updateConfig({
                          courtConfigs: gameConfig.courtConfigs.map((entry) => entry.courtNumber === config.courtNumber ? { ...entry, type } : entry),
                        })}
                      >
                        <Text style={[styles.toggleChipLabel, active && styles.toggleChipLabelActive]}>{type}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>

          <TouchableOpacity activeOpacity={0.94} onPress={() => navigation.navigate('Players')}>
            <LinearGradient colors={gradients.accent} style={styles.ctaButton}>
              <Text style={styles.ctaText}>Continue to Players</Text>
              <MaterialCommunityIcons name="arrow-right" size={20} color="#04110a" />
            </LinearGradient>
          </TouchableOpacity>
        </Surface>
      </View>

      <View style={styles.sidebarColumn}>
        {INFO_CARDS.map((card) => (
          <Surface key={card.title} style={styles.sideCard} elevation={0}>
            <View style={styles.sideCardIcon}>
              <MaterialCommunityIcons name={card.icon} size={20} color={theme.colors.lime} />
            </View>
            <Text style={styles.sideCardTitle}>{card.title}</Text>
            <Text style={styles.sideCardBody}>{card.body}</Text>
          </Surface>
        ))}

        <Button mode="outlined" style={styles.sidebarButton} labelStyle={styles.sidebarButtonLabel} onPress={() => navigation.navigate('Courts')}>
          Preview court board
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.lg, gap: theme.spacing.lg },
  contentTablet: { flexDirection: 'row', alignItems: 'flex-start' },
  mainColumn: { flex: 1, gap: theme.spacing.md },
  sidebarColumn: { width: '100%', gap: theme.spacing.md, maxWidth: 360 },
  eyebrow: { color: theme.colors.textMuted, fontSize: 12, letterSpacing: 2.4, fontWeight: '800' },
  title: { color: theme.colors.text, fontSize: 30, fontWeight: '900' },
  subtitle: { color: theme.colors.textSecondary, fontSize: 15, lineHeight: 24 },
  card: {
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  sectionTitle: { color: theme.colors.text, fontSize: 16, fontWeight: '800', marginTop: 4 },
  optionRow: { flexDirection: 'row', gap: theme.spacing.sm, flexWrap: 'wrap' },
  radioCard: {
    minWidth: 104,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  radioCardActive: { borderColor: 'rgba(132,204,22,0.35)', backgroundColor: 'rgba(132,204,22,0.14)' },
  radioDot: { width: 12, height: 12, borderRadius: 999, borderWidth: 2, borderColor: theme.colors.textMuted },
  radioDotActive: { backgroundColor: theme.colors.lime, borderColor: theme.colors.lime },
  radioLabel: { color: theme.colors.text, fontWeight: '700' },
  optionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  pillOption: { borderRadius: theme.radius.pill, paddingVertical: 10, paddingHorizontal: 16, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  pillOptionActive: { backgroundColor: 'rgba(16,185,129,0.16)', borderColor: 'rgba(16,185,129,0.32)' },
  pillLabel: { color: theme.colors.textSecondary, fontWeight: '700' },
  pillLabelActive: { color: theme.colors.text },
  courtCard: { flex: 1, minWidth: 130, borderRadius: theme.radius.md, padding: 16, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', alignItems: 'center', gap: 8 },
  courtCardActive: { backgroundColor: theme.colors.lime, borderColor: theme.colors.lime },
  courtLabel: { color: theme.colors.text, fontWeight: '800' },
  courtLabelActive: { color: '#04110a' },
  courtConfigColumn: { gap: theme.spacing.sm },
  courtConfigCard: { borderRadius: theme.radius.md, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', padding: 16, gap: 12 },
  courtConfigLabel: { color: theme.colors.text, fontWeight: '800', fontSize: 15 },
  courtConfigBody: { color: theme.colors.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 4 },
  toggleWrap: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: theme.radius.pill, padding: 4 },
  toggleChip: { flex: 1, borderRadius: theme.radius.pill, paddingVertical: 10, alignItems: 'center' },
  toggleChipActive: { backgroundColor: 'rgba(132,204,22,0.9)' },
  toggleChipLabel: { color: theme.colors.textSecondary, textTransform: 'capitalize', fontWeight: '700' },
  toggleChipLabelActive: { color: '#04110a' },
  ctaButton: { marginTop: theme.spacing.sm, borderRadius: theme.radius.pill, minHeight: 56, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: theme.spacing.sm },
  ctaText: { color: '#04110a', fontWeight: '900', fontSize: 16 },
  sideCard: { borderRadius: theme.radius.lg, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.outline, padding: theme.spacing.lg, gap: theme.spacing.sm },
  sideCardIcon: { width: 42, height: 42, borderRadius: 16, backgroundColor: 'rgba(132,204,22,0.12)', alignItems: 'center', justifyContent: 'center' },
  sideCardTitle: { color: theme.colors.text, fontSize: 18, fontWeight: '800' },
  sideCardBody: { color: theme.colors.textSecondary, fontSize: 14, lineHeight: 22 },
  sidebarButton: { borderRadius: theme.radius.pill, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.04)' },
  sidebarButtonLabel: { color: theme.colors.text, fontWeight: '700' },
});
