import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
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

  const renderPill = (label: string, active: boolean, onPress: () => void, extraStyle?: object) => (
    <TouchableOpacity style={[styles.pillTouch, extraStyle]} onPress={onPress} activeOpacity={0.92}>
      {active ? (
        <LinearGradient colors={['#a3e635', '#34d399']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={[styles.pill, extraStyle]}>
          <Text style={[styles.pillText, styles.pillTextActive]}>{label}</Text>
        </LinearGradient>
      ) : (
        <View style={[styles.pill, extraStyle]}>
          <Text style={styles.pillText}>{label}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Set up your club night</Text>

      <Surface style={styles.card} elevation={0}>
        <Text style={styles.cardTitle}>Session details</Text>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>Game duration</Text>
          <View style={styles.pillRow}>
            {DURATION_OPTIONS.map((duration) =>
              renderPill(`${duration} MIN`, gameConfig.gameDuration === duration, () => void updateConfig({ gameDuration: duration })),
            )}
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>Total session time:</Text>
          <View style={styles.pillRow}>
            {TOTAL_TIME_OPTIONS.map((minutes) =>
              renderPill(`${minutes} MIN`, gameConfig.totalTime === minutes, () => void updateConfig({ totalTime: minutes })),
            )}
          </View>
        </View>
      </Surface>

      <Surface style={styles.card} elevation={0}>
        <Text style={styles.cardTitle}>Game format</Text>

        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>Number of courts</Text>
          <View style={styles.pillRow}>
            {COURT_OPTIONS.map((courtCount) =>
              renderPill(
                String(courtCount),
                gameConfig.courts === courtCount,
                () =>
                  void updateConfig({
                    courts: courtCount,
                    courtConfigs: Array.from({ length: courtCount }, (_, index) =>
                      gameConfig.courtConfigs[index] ?? {
                        courtNumber: index + 1,
                        type: 'doubles' as const,
                      },
                    ),
                  }),
                styles.numberPill,
              ),
            )}
          </View>
        </View>

        <View style={styles.courtsColumn}>
          {gameConfig.courtConfigs.map((config) => (
            <View key={config.courtNumber} style={styles.courtBlock}>
              <Text style={styles.courtLabel}>Court {config.courtNumber}</Text>
              <View style={styles.pillRow}>
                {TYPE_OPTIONS.map((type) =>
                  renderPill(
                    type === 'doubles' ? 'DOUBLES' : 'SINGLES',
                    config.type === type,
                    () =>
                      void updateConfig({
                        courtConfigs: gameConfig.courtConfigs.map((entry) =>
                          entry.courtNumber === config.courtNumber ? { ...entry, type } : entry,
                        ),
                      }),
                    styles.flexPill,
                  ),
                )}
              </View>
            </View>
          ))}
        </View>
      </Surface>

      <View style={styles.footerRow}>
        <TouchableOpacity style={styles.secondaryButton} onPress={goBack} activeOpacity={0.92}>
          <Text style={styles.secondaryButtonText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.92} onPress={() => navigation.navigate('Players')}>
          <LinearGradient colors={['#a3e635', '#34d399']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.primaryButton}>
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
  title: { color: theme.colors.text, fontSize: 28, lineHeight: 32, fontWeight: '900' },
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: 22,
    padding: theme.spacing.lg,
    gap: theme.spacing.lg,
  },
  cardTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: '600',
  },
  sectionBlock: { gap: theme.spacing.sm },
  sectionLabel: { color: theme.colors.textSecondary, fontSize: 14, fontWeight: '700' },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  pillTouch: { alignSelf: 'flex-start' },
  pill: {
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: 9999,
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
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.subtleBg,
  },
  courtLabel: { color: theme.colors.text, fontSize: 15, fontWeight: '800' },
  footerRow: { flexDirection: 'row', gap: theme.spacing.sm },
  secondaryButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: 9999,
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
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: { color: theme.colors.black, fontSize: 15, fontWeight: '900' },
});
