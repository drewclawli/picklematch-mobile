import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Surface, Text } from 'react-native-paper';

import { theme } from '../theme';

const STATS = [
  { label: 'Sessions run', value: '14.2k' },
  { label: 'Matches played', value: '368k+' },
  { label: 'Setup time', value: '60 sec' },
] as const;

const logo = require('../../assets/icon.png');

export function HomeScreen() {
  const navigation = useNavigation<any>();
  const [sessionCode, setSessionCode] = useState('');

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        style={styles.flex}
      >
        <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.heroBlock}>
            <View style={styles.logoWrap}>
              <Image source={logo} style={styles.logo} resizeMode="contain" />
            </View>
            <Text style={styles.brandTitle}>PickleballMatch.fun</Text>
            <Text style={styles.brandSubtitle}>Run your club night with the same clean live flow as the web app.</Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.92}
            onPress={() => navigation.navigate('Session', { mode: 'create' })}
          >
            <Surface style={styles.primaryCard} elevation={0}>
              <Text style={styles.primaryCardEyebrow}>Start fresh</Text>
              <Text style={styles.primaryCardTitle}>CREATE A SESSION</Text>
              <Text style={styles.primaryCardBody}>Build tonight&apos;s courts, players, and rotations in seconds.</Text>
            </Surface>
          </TouchableOpacity>

          <Surface style={styles.secondaryCard} elevation={0}>
            <Text style={styles.secondaryCardEyebrow}>Jump back in</Text>
            <Text style={styles.secondaryCardTitle}>JOIN WITH A CODE</Text>
            <Text style={styles.secondaryCardBody}>Enter a game code to sync into an existing live session.</Text>

            <View style={styles.joinRow}>
              <View style={styles.codeInputWrap}>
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
          </Surface>

          <View style={styles.statsRow}>
            {STATS.map((item) => (
              <View key={item.label} style={styles.statItem}>
                <Text style={styles.statValue}>{item.value}</Text>
                <Text style={styles.statLabel}>{item.label}</Text>
              </View>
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
  content: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  heroBlock: {
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
  },
  logoWrap: {
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: theme.radius.lg,
  },
  brandTitle: {
    color: theme.colors.text,
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '900',
    textAlign: 'center',
  },
  brandSubtitle: {
    color: theme.colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 320,
  },
  primaryCard: {
    minHeight: 156,
    borderRadius: theme.radius.xl,
    backgroundColor: theme.colors.accent,
    padding: theme.spacing.lg,
    justifyContent: 'space-between',
    gap: theme.spacing.xs,
  },
  primaryCardEyebrow: {
    color: theme.colors.black,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.4,
  },
  primaryCardTitle: {
    color: theme.colors.black,
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '900',
  },
  primaryCardBody: {
    color: theme.colors.black,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
  },
  secondaryCard: {
    minHeight: 184,
    borderRadius: theme.radius.xl,
    backgroundColor: theme.colors.subtleBg,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  secondaryCardEyebrow: {
    color: theme.colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.4,
  },
  secondaryCardTitle: {
    color: theme.colors.text,
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '900',
  },
  secondaryCardBody: {
    color: theme.colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  joinRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    alignItems: 'center',
    marginTop: theme.spacing.xs,
  },
  codeInputWrap: {
    flex: 1,
    minHeight: 50,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  codeInput: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1.5,
    paddingVertical: 0,
  },
  joinButton: {
    minHeight: 50,
    paddingHorizontal: 18,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.subtleBg,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  joinButtonDisabled: {
    opacity: 0.45,
  },
  joinButtonText: {
    color: theme.colors.text,
    fontWeight: '900',
    fontSize: 14,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'stretch',
    paddingTop: theme.spacing.sm,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 6,
    gap: 4,
  },
  statValue: {
    color: theme.colors.accent,
    fontSize: 22,
    fontWeight: '900',
  },
  statLabel: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
});
