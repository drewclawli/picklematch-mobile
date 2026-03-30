import React, { useMemo, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Button, Surface, Text } from 'react-native-paper';

import { gradients, theme } from '../theme';

const FEATURES = [
  {
    title: 'Instant setup',
    description: 'Kick off a premium round-robin flow in under a minute.',
    icon: 'lightning-bolt',
  },
  {
    title: 'QR code join',
    description: 'Bring players in fast with a code or shared invite link.',
    icon: 'qrcode-scan',
  },
  {
    title: '1–2 courts',
    description: 'Designed for compact sessions without spreadsheet chaos.',
    icon: 'tennis-ball',
  },
  {
    title: 'Live leaderboard',
    description: 'See rankings update instantly as scores roll in.',
    icon: 'trophy-outline',
  },
] as const;

function GradientHeadline() {
  return (
    <MaskedView
      maskElement={
        <View>
          <Text style={styles.heroTitle}>Your pickleball night,</Text>
          <Text style={styles.heroTitle}>organized in 60 seconds.</Text>
        </View>
      }
    >
      <LinearGradient colors={gradients.accent} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.8 }}>
        <Text style={[styles.heroTitle, styles.heroTitleTransparent]}>Your pickleball night,</Text>
        <Text style={[styles.heroTitle, styles.heroTitleTransparent]}>organized in 60 seconds.</Text>
      </LinearGradient>
    </MaskedView>
  );
}

export function HomeScreen() {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const [sessionCode, setSessionCode] = useState('');
  const isTablet = width >= 900;
  const cardWidth = useMemo(() => {
    if (width >= 1100) return '48%';
    if (width >= 680) return '48.5%';
    return '100%';
  }, [width]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        style={styles.flex}
      >
        <View style={styles.screen}>
          <LinearGradient
            pointerEvents="none"
            colors={gradients.backgroundOrbA}
            start={{ x: 0.1, y: 0.1 }}
            end={{ x: 0.9, y: 0.9 }}
            style={styles.orbTop}
          />
          <LinearGradient
            pointerEvents="none"
            colors={gradients.backgroundOrbB}
            start={{ x: 0.2, y: 0.2 }}
            end={{ x: 1, y: 1 }}
            style={styles.orbBottom}
          />

          <ScrollView
            contentContainerStyle={[
              styles.content,
              isTablet ? styles.contentTablet : null,
            ]}
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.heroSection, isTablet ? styles.heroTablet : null]}>
              <View style={styles.eyebrowRow}>
                <View style={styles.eyebrowDot} />
                <Text style={styles.eyebrow}>PICKLEMATCH</Text>
              </View>

              <GradientHeadline />

              <Text style={styles.heroBody}>
                Premium court-night control for hosts who want fast setup, clean rotations,
                and a leaderboard that feels alive.
              </Text>

              <LinearGradient
                colors={gradients.heroGlow}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.heroChip}
              >
                <MaterialCommunityIcons name="sparkles" size={18} color={theme.colors.lime} />
                <Text style={styles.heroChipText}>Built for fast social sessions and compact clubs</Text>
              </LinearGradient>
            </View>

            <View style={[styles.panelColumn, isTablet ? styles.panelColumnTablet : null]}>
              <Surface style={styles.glassCard} elevation={0}>
                <Text style={styles.sectionLabel}>Feature strip</Text>
                <View style={styles.featureGrid}>
                  {FEATURES.map((feature) => (
                    <View key={feature.title} style={[styles.featureCard, { width: cardWidth }]}>
                      <View style={styles.featureIconWrap}>
                        <MaterialCommunityIcons
                          name={feature.icon}
                          size={22}
                          color={theme.colors.lime}
                        />
                      </View>
                      <Text style={styles.featureTitle}>{feature.title}</Text>
                      <Text style={styles.featureDescription}>{feature.description}</Text>
                    </View>
                  ))}
                </View>
              </Surface>

              <Surface style={[styles.glassCard, styles.actionCard]} elevation={0}>
                <Text style={styles.sectionLabel}>Action panel</Text>
                <Text style={styles.actionTitle}>Ready to host tonight&apos;s games?</Text>
                <Text style={styles.actionBody}>
                  Start a new session for your courts or jump into an existing room with a code.
                </Text>

                <TouchableOpacity activeOpacity={0.92} onPress={() => navigation.navigate('Session', { mode: 'create' })}>
                  <LinearGradient
                    colors={gradients.accent}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.primaryButton}
                  >
                    <MaterialCommunityIcons name="plus-circle-outline" size={20} color="#04110a" />
                    <Text style={styles.primaryButtonText}>Create session</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <View style={styles.joinWrap}>
                  <Text style={styles.joinLabel}>Join existing</Text>
                  <View style={styles.joinRow}>
                    <View style={styles.inputShell}>
                      <MaterialCommunityIcons
                        name="login-variant"
                        size={18}
                        color={theme.colors.textMuted}
                      />
                      <TextInput
                        value={sessionCode}
                        onChangeText={(value) => setSessionCode(value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))}
                        placeholder="Enter code"
                        placeholderTextColor={theme.colors.textMuted}
                        autoCapitalize="characters"
                        autoCorrect={false}
                        style={styles.input}
                        selectionColor={theme.colors.lime}
                        maxLength={6}
                      />
                    </View>
                    <Button
                      mode="contained-tonal"
                      contentStyle={styles.joinButtonContent}
                      style={styles.joinButton}
                      labelStyle={styles.joinButtonLabel}
                      disabled={sessionCode.length < 4}
                      onPress={() => navigation.navigate('Session', { mode: 'join', code: sessionCode })}
                    >
                      Join
                    </Button>
                  </View>
                </View>
              </Surface>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
    gap: theme.spacing.lg,
  },
  contentTablet: {
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'space-between',
  },
  heroSection: {
    gap: theme.spacing.md,
  },
  heroTablet: {
    flex: 1,
    maxWidth: 560,
    paddingRight: theme.spacing.md,
    justifyContent: 'center',
  },
  panelColumn: {
    gap: theme.spacing.lg,
  },
  panelColumnTablet: {
    flex: 1,
    maxWidth: 620,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  eyebrowDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: theme.colors.lime,
    shadowColor: theme.colors.lime,
    shadowOpacity: 0.85,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  eyebrow: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2.4,
  },
  heroTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.hero,
    lineHeight: 48,
    fontWeight: '900',
    letterSpacing: -1.5,
  },
  heroTitleTransparent: {
    color: 'transparent',
  },
  heroBody: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
    lineHeight: 26,
    maxWidth: 540,
  },
  heroChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    borderRadius: theme.radius.pill,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(132, 204, 22, 0.18)',
  },
  heroChipText: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  glassCard: {
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    padding: theme.spacing.lg,
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    overflow: 'hidden',
  },
  sectionLabel: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1.6,
    marginBottom: theme.spacing.md,
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  featureCard: {
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    minHeight: 148,
  },
  featureIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    backgroundColor: 'rgba(132, 204, 22, 0.1)',
  },
  featureTitle: {
    color: theme.colors.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 8,
  },
  featureDescription: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
  },
  actionCard: {
    gap: theme.spacing.sm,
  },
  actionTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.title,
    fontWeight: '800',
  },
  actionBody: {
    color: theme.colors.textSecondary,
    fontSize: 15,
    lineHeight: 23,
    marginBottom: theme.spacing.md,
  },
  primaryButton: {
    minHeight: 58,
    borderRadius: theme.radius.pill,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: theme.spacing.xs,
    shadowColor: theme.colors.lime,
    shadowOpacity: 0.38,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
  },
  primaryButtonText: {
    color: '#04110a',
    fontSize: 16,
    fontWeight: '800',
  },
  joinWrap: {
    marginTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  joinLabel: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  joinRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    alignItems: 'center',
  },
  inputShell: {
    flex: 1,
    minHeight: 56,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  input: {
    flex: 1,
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 2.5,
    paddingVertical: 0,
  },
  joinButton: {
    borderRadius: theme.radius.pill,
    backgroundColor: 'rgba(132, 204, 22, 0.12)',
  },
  joinButtonContent: {
    minHeight: 56,
    paddingHorizontal: 10,
  },
  joinButtonLabel: {
    color: theme.colors.lime,
    fontWeight: '800',
    fontSize: 14,
  },
  orbTop: {
    position: 'absolute',
    width: 380,
    height: 380,
    borderRadius: 999,
    top: -130,
    left: -80,
  },
  orbBottom: {
    position: 'absolute',
    width: 420,
    height: 420,
    borderRadius: 999,
    bottom: -200,
    right: -140,
  },
});
