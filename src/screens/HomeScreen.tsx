import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { Surface, Text } from 'react-native-paper';

import { gradients, theme } from '../theme';

const STATS = [
  { label: 'Total matches', value: '368k+' },
  { label: 'Club nights run', value: '14.2k' },
  { label: 'Avg. setup time', value: '60 sec' },
] as const;

export function HomeScreen() {
  const navigation = useNavigation<any>();
  const [sessionCode, setSessionCode] = useState('');

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        style={styles.flex}
      >
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
          <LinearGradient colors={gradients.header} style={styles.brandStrip}>
            <Text style={styles.brandTitle}>PICKLEBALLMATCH</Text>
            <Text style={styles.brandSubtitle}>Casual club-night utility</Text>
          </LinearGradient>

          <Surface style={styles.heroCard} elevation={0}>
            <Text style={styles.eyebrow}>Club night flow</Text>
            <Text style={styles.heroTitle}>Run a smoother pickleball session.</Text>
            <Text style={styles.heroBody}>
              Create a fresh room for tonight or jump back in with a code. Same dark UI,
              same live leaderboard feel as the web app.
            </Text>

            <TouchableOpacity
              activeOpacity={0.92}
              onPress={() => navigation.navigate('Session', { mode: 'create' })}
            >
              <LinearGradient colors={gradients.accent} style={styles.primaryButton}>
                <MaterialCommunityIcons name="plus-circle-outline" size={20} color={theme.colors.black} />
                <Text style={styles.primaryButtonText}>CREATE A SESSION</Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.joinCard}>
              <Text style={styles.joinLabel}>JOIN WITH A CODE</Text>
              <View style={styles.joinRow}>
                <View style={styles.codeInputWrap}>
                  <MaterialCommunityIcons name="keyboard-outline" size={18} color={theme.colors.textMuted} />
                  <TextInput
                    value={sessionCode}
                    onChangeText={(value) =>
                      setSessionCode(value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))
                    }
                    placeholder="ENTER CODE"
                    placeholderTextColor={theme.colors.textMuted}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    style={styles.codeInput}
                    maxLength={6}
                    selectionColor={theme.colors.accent}
                  />
                </View>
                <TouchableOpacity
                  activeOpacity={0.92}
                  style={[styles.joinButton, sessionCode.length < 4 && styles.joinButtonDisabled]}
                  disabled={sessionCode.length < 4}
                  onPress={() => navigation.navigate('Session', { mode: 'join', code: sessionCode })}
                >
                  <Text style={styles.joinButtonText}>JOIN</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Surface>

          <View style={styles.statsRow}>
            {STATS.map((item) => (
              <Surface key={item.label} style={styles.statCard} elevation={0}>
                <Text style={styles.statValue}>{item.value}</Text>
                <Text style={styles.statLabel}>{item.label}</Text>
              </Surface>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: theme.colors.background },
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xxl, gap: theme.spacing.md },
  brandStrip: {
    borderRadius: theme.radius.md,
    paddingVertical: 18,
    paddingHorizontal: 18,
  },
  brandTitle: {
    color: theme.colors.black,
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  brandSubtitle: {
    color: 'rgba(4,17,10,0.7)',
    fontSize: 13,
    marginTop: 4,
    fontWeight: '600',
  },
  heroCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  eyebrow: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.8,
  },
  heroTitle: {
    color: theme.colors.text,
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '900',
  },
  heroBody: {
    color: theme.colors.textSecondary,
    fontSize: 15,
    lineHeight: 23,
  },
  primaryButton: {
    minHeight: 54,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  primaryButtonText: {
    color: theme.colors.black,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  joinCard: {
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.surfaceSoft,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  joinLabel: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    letterSpacing: 1.6,
    fontWeight: '700',
  },
  joinRow: { flexDirection: 'row', gap: theme.spacing.sm, alignItems: 'center' },
  codeInputWrap: {
    flex: 1,
    minHeight: 50,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  codeInput: {
    flex: 1,
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1.5,
    paddingVertical: 0,
  },
  joinButton: {
    minHeight: 50,
    paddingHorizontal: 18,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.accentBg,
    borderWidth: 1,
    borderColor: theme.colors.accent,
  },
  joinButtonDisabled: {
    opacity: 0.45,
  },
  joinButtonText: {
    color: theme.colors.accent,
    fontWeight: '900',
    fontSize: 14,
  },
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  statCard: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
  },
  statValue: {
    color: theme.colors.accent,
    fontSize: 24,
    fontWeight: '900',
  },
  statLabel: {
    color: theme.colors.textSecondary,
    marginTop: 4,
    fontSize: 13,
  },
});
