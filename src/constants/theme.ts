export const Colors = {
  background: '#0f0a1e',
  surface: '#1a1033',
  card: '#1e1535',
  border: 'rgba(124,58,237,0.2)',
  borderStrong: 'rgba(124,58,237,0.4)',

  primary: '#7c3aed',
  primaryLight: '#a78bfa',
  primaryDark: '#6d28d9',
  primaryGlow: 'rgba(124,58,237,0.15)',

  success: '#22c55e',
  successLight: 'rgba(34,197,94,0.15)',
  warning: '#f59e0b',
  warningLight: 'rgba(245,158,11,0.15)',
  error: '#ef4444',
  errorLight: 'rgba(239,68,68,0.15)',
  info: '#3b82f6',
  infoLight: 'rgba(59,130,246,0.15)',

  textPrimary: '#ffffff',
  textSecondary: '#a1a1aa',
  textMuted: '#52525b',

  overlay: 'rgba(0,0,0,0.7)',
  overlayLight: 'rgba(0,0,0,0.4)',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const BorderRadius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 30,
} as const;

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

export const Shadow = {
  sm: {
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
};
