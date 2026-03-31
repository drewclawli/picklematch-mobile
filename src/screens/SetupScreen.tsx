import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { Surface, Text } from 'react-native-paper';

import { useGame } from '../context/GameContext';
import { gradients, theme } from '../theme';

const DURATION_OPTIONS = [10, 12, 15] as const;
const COURT_OPTIONS = [1, 2] as const;
const TYPE_OPTIONS = ['doubles', 'singles'] as const;

type SetupScreenProps = {
  navigation: { navigate: (tab: 'Setup' | 'Players') => void };
  goBack: () => void;
};

export function SetupScreen({ navigation, goBack }: SetupScreenProps) {
  const { gameConfig, updateConfig } = useGame();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Set up your club night</Text>
      <Text style={styles.subtitle}>
        Match the session timing and court format before you add the player list.
      </Text>

      <Surface style={styles.card} elevation={0}>
        <Text style={styles.cardLabel}>Session details</Text>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>Choose game duration:</Text>
          <View style={styles.pillRow}>
            {DURATION_OPTIONS.map((duration) => {
              const active = gameConfig.gameDuration === duration;
              return (
                <TouchableOpacity
                  key={duration}
                  style={[styles.pill, active && styles.pillActive]}
                  onPress={() => void updateConfig({ gameDuration: duration })}
                >
                  <Text style={[styles.pillText, active && styles.pillTextActive]}>{duration} min</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>Total session time:</Text>
          <View style={styles.totalTimeChip}>
            <Text style={styles.totalTimeValue}>{gameConfig.totalTime} min</Text>
          </View>
        </View>
      </Surface>

      <Surface style={styles.card} elevation={0}>
        <Text style={styles.cardLabel}>Game format</Text>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>Number of courts:</Text>
          <View style={styles.pillRow}>
            {COURT_OPTIONS.map((courtCount) => {
              const active = gameConfig.courts === courtCount;
              return (
                <TouchableOpacity
                  key={courtCount}
                  style={[styles.pill, active && styles.pillActive]}
                  onPress={() =>
                    void updateConfig({
                      courts: courtCount,
                      courtConfigs: Array.from({ length: courtCount }, (_, index) =>
                        gameConfig.courtConfigs[index] ?? {
                          courtNumber: index + 1,
                          type: 'doubles' as const,
                        },
                      ),
                    })
                  }
                >
                  <Text style={[styles.pillText, active && styles.pillTextActive]}>{courtCount}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>Courts type:</Text>
          <View style={styles.typeColumn}>
            {gameConfig.courtConfigs.map((config) => (
              <View key={config.courtNumber} style={styles.courtRow}>
                <View style={styles.courtHeadingRow}>
                  <MaterialCommunityIcons name="tennis-ball" size={16} color={theme.colors.accent} />
                  <Text style={styles.courtTitle}>Court {config.courtNumber}</Text>
                </View>
                <View style={styles.pillRow}>
                  {TYPE_OPTIONS.map((type) => {
                    const active = config.type === type;
                    return (
                      <TouchableOpacity
                        key={`${config.courtNumber}-${type}`}
                        style={[styles.pill, styles.flexPill, active && styles.pillActive]}
                        onPress={() =>
                          void updateConfig({
                            courtConfigs: gameConfig.courtConfigs.map((entry) =>
                              entry.courtNumber === config.courtNumber ? { ...entry, type } : entry,
                            ),
                          })
                        }
                      >
                        <Text style={[styles.pillText, active && styles.pillTextActive]}>
                          {type === 'doubles' ? 'Doubles' : 'Singles'}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
        </View>
      </Surface>

      <View style={styles.footerRow}>
        <TouchableOpacity style={styles.secondaryButton} onPress={goBack}>
          <Text style={styles.secondaryButtonText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.92} onPress={() => navigation.navigate('Players')}>
          <LinearGradient colors={gradients.accent} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Next: Add players →</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xxl, gap: theme.spacing.md },
  title: { color: theme.colors.text, fontSize: 30, lineHeight: 34, fontWeight: '900' },
  subtitle: { color: theme.colors.textSecondary, fontSize: 15, lineHeight: 22 },
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.lg,
  },
  cardLabel: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.8,
  },
  sectionBlock: { gap: theme.spacing.sm },
  sectionTitle: { color: theme.colors.text, fontSize: 16, fontWeight: '800' },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  pill: {
    minWidth: 72,
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flexPill: { flex: 1 },
  pillActive: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  pillText: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  pillTextActive: {
    color: theme.colors.black,
  },
  totalTimeChip: {
    alignSelf: 'flex-start',
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.accentBgStrong,
    borderWidth: 1,
    borderColor: theme.colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  totalTimeValue: { color: theme.colors.accent, fontSize: 15, fontWeight: '900' },
  typeColumn: { gap: theme.spacing.md },
  courtRow: {
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.surfaceSoft,
  },
  courtHeadingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  courtTitle: { color: theme.colors.text, fontSize: 15, fontWeight: '800' },
  footerRow: { flexDirection: 'row', gap: theme.spacing.sm },
  secondaryButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.surface,
  },
  secondaryButtonText: { color: theme.colors.text, fontSize: 15, fontWeight: '800' },
  primaryButton: {
    minHeight: 52,
    paddingHorizontal: 18,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: { color: theme.colors.black, fontSize: 15, fontWeight: '900' },
});
