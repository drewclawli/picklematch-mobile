import { MD3DarkTheme, configureFonts } from 'react-native-paper';

const palette = {
  background: '#0f1117',
  surface: '#1a1b21',
  surfaceStrong: '#1d1f26',
  surfaceSoft: '#15171d',
  outline: '#2a2b31',
  text: '#ffffff',
  textSecondary: '#9ca3af',
  textMuted: '#6b7280',
  accent: '#7cdda4',
  lime: '#7cdda4',
  emerald: '#98efbd',
  accentDark: '#0f1f17',
  blueBadge: '#3b82f6',
  blueBadgeBg: 'rgba(59, 130, 246, 0.18)',
  accentBg: 'rgba(124, 221, 164, 0.16)',
  accentBgStrong: 'rgba(124, 221, 164, 0.24)',
  danger: '#ef4444',
  dangerBg: 'rgba(239, 68, 68, 0.14)',
  black: '#04110a',
};

export const theme = {
  colors: palette,
  spacing: {
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 28,
    xxl: 40,
  },
  radius: {
    sm: 10,
    md: 14,
    lg: 18,
    pill: 999,
  },
  typography: {
    hero: 34,
    title: 24,
    body: 16,
    caption: 12,
  },
};

export const paperTheme = {
  ...MD3DarkTheme,
  roundness: theme.radius.md,
  colors: {
    ...MD3DarkTheme.colors,
    primary: palette.accent,
    secondary: palette.blueBadge,
    background: palette.background,
    surface: palette.surface,
    surfaceVariant: palette.surfaceSoft,
    onPrimary: palette.black,
    onSecondary: palette.text,
    onBackground: palette.text,
    onSurface: palette.text,
    onSurfaceVariant: palette.textSecondary,
    outline: palette.outline,
    backdrop: 'rgba(15, 17, 23, 0.82)',
    error: palette.danger,
  },
  fonts: configureFonts({
    config: {
      displayLarge: { fontFamily: 'System', fontWeight: '800' },
      displayMedium: { fontFamily: 'System', fontWeight: '800' },
      headlineLarge: { fontFamily: 'System', fontWeight: '800' },
      headlineMedium: { fontFamily: 'System', fontWeight: '700' },
      titleLarge: { fontFamily: 'System', fontWeight: '700' },
      bodyLarge: { fontFamily: 'System', fontWeight: '500' },
      bodyMedium: { fontFamily: 'System', fontWeight: '400' },
      labelLarge: { fontFamily: 'System', fontWeight: '700' },
    },
  }),
};

export const gradients = {
  accent: [palette.accent, '#98efbd'] as const,
  header: ['#7cdda4', '#6ec992'] as const,
};

export type AppTheme = typeof theme;
