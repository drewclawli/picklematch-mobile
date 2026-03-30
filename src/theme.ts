import { MD3DarkTheme, configureFonts } from 'react-native-paper';

const palette = {
  background: '#090e1a',
  surface: 'rgba(15, 23, 42, 0.72)',
  surfaceStrong: 'rgba(15, 23, 42, 0.92)',
  surfaceSoft: 'rgba(148, 163, 184, 0.08)',
  outline: 'rgba(148, 163, 184, 0.18)',
  text: 'rgba(255,255,255,0.92)',
  textSecondary: 'rgba(255,255,255,0.58)',
  textMuted: 'rgba(255,255,255,0.35)',
  lime: '#84cc16',
  emerald: '#10b981',
  glow: 'rgba(132, 204, 22, 0.28)',
  danger: '#ef4444',
};

export const theme = {
  colors: palette,
  spacing: {
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 40,
  },
  radius: {
    sm: 14,
    md: 20,
    lg: 28,
    pill: 999,
  },
  typography: {
    hero: 42,
    title: 24,
    body: 16,
    caption: 13,
  },
};

export const paperTheme = {
  ...MD3DarkTheme,
  roundness: theme.radius.md,
  colors: {
    ...MD3DarkTheme.colors,
    primary: palette.lime,
    secondary: palette.emerald,
    background: palette.background,
    surface: '#101828',
    surfaceVariant: '#172033',
    onPrimary: '#04110a',
    onSecondary: '#04110a',
    onBackground: palette.text,
    onSurface: palette.text,
    onSurfaceVariant: palette.textSecondary,
    outline: 'rgba(255,255,255,0.12)',
    backdrop: 'rgba(9,14,26,0.82)',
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
  accent: [palette.lime, palette.emerald] as const,
  heroGlow: ['rgba(132, 204, 22, 0.28)', 'rgba(16, 185, 129, 0.02)'] as const,
  backgroundOrbA: ['rgba(132, 204, 22, 0.18)', 'rgba(132, 204, 22, 0)'] as const,
  backgroundOrbB: ['rgba(16, 185, 129, 0.15)', 'rgba(16, 185, 129, 0)'] as const,
};

export type AppTheme = typeof theme;
