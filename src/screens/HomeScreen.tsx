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
import { LinearGradient } from 'expo-linear-gradient';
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
      <View style={styles.gradientShell}>
        <LinearGradient
          pointerEvents="none"
          colors={['rgba(16,185,129,0.18)', 'rgba(16,185,129,0.08)', 'transparent']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.topGlow}
        />
        <LinearGradient
          pointerEvents="none"
          colors={['rgba(6,82,99,0.18)', 'rgba(6,82,99,0.08)', 'transparent']}
          start={{ x: 1, y: 0 }}
          end={{ x: 0.2, y: 1 }}
          style={styles.rightGlow}
        />

        <KeyboardAvoidingView
          behavior={Platform.select({ ios: 'padding', android: undefined })}
          style={styles.flex}
        >
          <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <View style={styles.heroBlock}>
              <View style={styles.headerRow}>
                <View style={styles.logoWrap}>
                  <Image source={logo} style={styles.logo} resizeMode="contain" />
                </View>
                <View style={styles.headerTextBlock}>
                  <Text style={styles.eyebrow}>Live club session</Text>
                  <Text style={styles.brandTitle}>PickleballMatch.fun</Text>
                </View>
              </View>

              <Text style={styles.brandSubtitle}>Run your club night with the same clean live flow as the web app.</Text>

              <View style={styles.codeBadge}>
                <Text style={styles.codeBadgeText}>Join code</Text>
                <Text style={styles.codeBadgeCode}> MOBILE</Text>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.92}
              onPress={() => navigation.navigate('Session', { mode: 'create' })}
            >
              <LinearGradient
                colors={['#a3e635', '#34d399']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.primaryCard}
              >
                <Text style={styles.primaryCardEyebrow}>Start fresh</Text>
                <Text style={styles.primaryCardTitle}>CREATE A SESSION</Text>
                <Text style={styles.primaryCardBody}>Build tonight&apos;s courts, players, and rotations in seconds.</Text>
              </LinearGradient>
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
                <LinearGradient
                  key={item.label}
                  colors={item.label === 'Setup time' ? ['rgba(15,23,42,0.92)', 'rgba(6,78,59,0.3)'] : ['rgba(15,23,42,0.88)', 'rgba(2,6,23,0.78)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.statItem}
                >
                  <Text style={styles.statLabel}>{item.label}</Text>
                  <Text style={styles.statValue}>{item.value}</Text>
                </LinearGradient>
              ))}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: theme.colors.background },
  gradientShell: { flex: 1, backgroundColor: theme.colors.background },
  topGlow: {
    position: 'absolute',
    top: -24,
    left: 36,
    right: 36,
    height: 220,
    borderRadius: 180,
  },
  rightGlow: {
    position: 'absolute',
    top: 12,
    right: -36,
    width: 220,
    height: 180,
    borderRadius: 180,
  },
  screen: { flex: 1, backgroundColor: 'transparent' },
  content: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  heroBlock: {
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTextBlock: {
    flex: 1,
    gap: 2,
  },
  logoWrap: {
    width: 40,
    height: 40,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 16,
  },
  eyebrow: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 2.4,
  },
  brandTitle: {
    color: theme.colors.text,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
  },
  brandSubtitle: {
    color: theme.colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 320,
  },
  codeBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  codeBadgeText: {
    color: theme.colors.text,
    fontSize: 14,
  },
  codeBadgeCode: {
    color: '#bef264',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Platform.select({ ios: 'Courier', android: 'monospace', default: 'monospace' }),
  },
  primaryCard: {
    minHeight: 156,
    borderRadius: 22,
    padding: theme.spacing.lg,
    justifyContent: 'space-between',
    gap: theme.spacing.xs,
  },
  primaryCardEyebrow: {
    color: theme.colors.black,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.8,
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
    borderRadius: 22,
    backgroundColor: 'rgba(2,6,23,0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  secondaryCardEyebrow: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1.8,
  },
  secondaryCardTitle: {
    color: theme.colors.text,
    fontSize: 20,
    lineHeight: 24,
    fontWeight: '600',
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
    minHeight: 44,
    borderRadius: theme.radius.md,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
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
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  joinButtonDisabled: {
    opacity: 0.45,
  },
  joinButtonText: {
    color: theme.colors.text,
    fontWeight: '700',
    fontSize: 14,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'stretch',
    gap: 8,
    paddingTop: theme.spacing.sm,
  },
  statItem: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  statLabel: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1.8,
    textAlign: 'center',
  },
  statValue: {
    color: theme.colors.text,
    marginTop: 4,
    fontSize: 20,
    fontWeight: '600',
  },
});
