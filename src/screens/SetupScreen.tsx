import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Surface, Text } from 'react-native-paper';

import { useGame } from '../context/GameContext';
import { theme } from '../theme';

const DURATION_OPTIONS = [10, 12, 15] as const;
const TOTAL_TIME_OPTIONS = [60, 90, 120] as const;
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

      <Surface style={styles.card} elevation={0}>
        <Text style={styles.cardTitle}>Session details</Text>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>Game duration</Text>
          <View style={styles.pillRow}>
            {DURATION_OPTIONS.map((duration) => {
              const active = gameConfig.gameDuration === duration;
              return (
                <TouchableOpacity
                  key={duration}
                  style={[styles.pill, active && styles.pillActive]}
                  onPress={() => void updateConfig({ gameDuration: duration })}
                >
                  <Text style={[styles.pillText, active && styles.pillTextActive]}>{duration} MIN</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>Total session time:</Text>
          <View style={styles.pillRow}>
            {TOTAL_TIME_OPTIONS.map((minutes) => {
              const active = gameConfig.totalTime === minutes;
              return (
                <TouchableOpacity
                  key={minutes}
                  style={[styles.pill, active && styles.pillActive]}
                  onPress={() => void updateConfig({ totalTime: minutes })}
                >
                  <Text style={[styles.pillText, active && styles.pillTextActive]}>{minutes} MIN</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Surface>

      <Surface style={styles.card} elevation={0}>
        <Text style={styles.cardTitle}>Game format</Text>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>Number of courts</Text>
          <View style={styles.pillRow}>
            {COURT_OPTIONS.map((courtCount) => {
              const active = gameConfig.courts === courtCount;
              return (
                <TouchableOpacity
                  key={courtCount}
                  style={[styles.pill, styles.numberPill, active && styles.pillActive]}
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

        <View style={styles.courtsColumn}>
          {gameConfig.courtConfigs.map((config) => (
            <View key={config.courtNumber} style={styles.courtBlock}>
              <Text style={styles.courtLabel}>Court {config.courtNumber}</Text>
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
                        {type === 'doubles' ? 'DOUBLES' : 'SINGLES'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      </Surface>

      <View style={styles.footerRow}>
        <TouchableOpacity style={styles.secondaryButton} onPress={goBack}>
          <Text style={styles.secondaryButtonText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.92} style={styles.primaryButton} onPress={() => navigation.navigate('Players')}>
          <Text style={styles.primaryButtonText}>Next: Add players →</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xxl, gap: theme.spacing.md },
  title: { color: theme.colors.text, fontSize: 28, lineHeight: 32, fontWeight: '900' },
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    gap: theme.spacing.lg,
  },
  cardTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: '800',
  },
  sectionBlock: { gap: theme.spacing.sm },
  sectionLabel: { color: theme.colors.textSecondary, fontSize: 14, fontWeight: '700' },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  pill: {
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.subtleBg,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberPill: {
    minWidth: 56,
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
  courtsColumn: { gap: theme.spacing.md },
  courtBlock: {
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.subtleBg,
  },
  courtLabel: { color: theme.colors.text, fontSize: 15, fontWeight: '800' },
  footerRow: { flexDirection: 'row', gap: theme.spacing.sm },
  secondaryButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.subtleBg,
  },
  secondaryButtonText: { color: theme.colors.text, fontSize: 15, fontWeight: '800' },
  primaryButton: {
    minHeight: 52,
    paddingHorizontal: 18,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.accent,
  },
  primaryButtonText: { color: theme.colors.black, fontSize: 15, fontWeight: '900' },
});
