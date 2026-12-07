import { Platform, TextStyle, ViewStyle } from 'react-native';

/**
 * MediCare+ Clinical Design System Tokens
 * Tuned for clean mobile readability and balanced whitespace.
 */
export const MedicareColors = {
  primary: '#0077B6',
  primaryHover: '#006399',
  primaryActive: '#005280',
  secondary: '#48CAE4',
  tertiary: '#90E0EF',
  background: '#FAFCFF',
  surface: '#FFFFFF',
  surfaceMuted: '#F8FAFC',
  surfaceTint: '#F0F7FF',
  surfaceTintActive: '#E0EFFF',
  border: '#E2E8F0',
  borderInput: '#CBD5E1',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  disabledBg: '#E2E8F0',
  disabledText: '#94A3B8',

  // Semantic colors
  success: '#059669',
  successBg: '#ECFDF5',
  successBorder: '#A7F3D0',
  warning: '#D97706',
  warningBg: '#FFFBEB',
  warningBorder: '#FDE68A',
  error: '#DC2626',
  errorHover: '#B91C1C',
  errorActive: '#991B1B',
  errorBg: '#FEF2F2',
  errorBorder: '#FECACA',
  info: '#0077B6',
  infoBg: '#F0F7FF',
  infoBorder: '#90E0EF',
} as const;

export const MedicareSpacing = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  xxl: 36,
} as const;

export const MedicareLayout = {
  maxContentWidth: 440,
  screenPaddingHorizontal: 20,
  screenPaddingVertical: 20,
} as const;

export const MedicareRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

export const MedicareFonts = {
  headline: Platform.select({
    ios: 'System',
    android: 'sans-serif-medium',
    default: 'System',
  }),
  body: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: 'System',
  }),
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: 'monospace',
  }),
} as const;

export const MedicareTypography: Record<string, TextStyle> = {
  display: {
    fontFamily: MedicareFonts.headline,
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 34,
    letterSpacing: 0.3,
    color: MedicareColors.textPrimary,
  },
  headline: {
    fontFamily: MedicareFonts.headline,
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 28,
    letterSpacing: 0.15,
    color: MedicareColors.textPrimary,
  },
  subhead: {
    fontFamily: MedicareFonts.headline,
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 23,
    color: MedicareColors.textPrimary,
  },
  bodyLarge: {
    fontFamily: MedicareFonts.body,
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
    color: MedicareColors.textPrimary,
  },
  body: {
    fontFamily: MedicareFonts.body,
    fontSize: 14.5,
    fontWeight: '400',
    lineHeight: 21,
    color: MedicareColors.textPrimary,
  },
  bodySmall: {
    fontFamily: MedicareFonts.body,
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 19,
    color: MedicareColors.textSecondary,
  },
  caption: {
    fontFamily: MedicareFonts.body,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 17,
    letterSpacing: 0.1,
    color: MedicareColors.textSecondary,
  },
  overline: {
    fontFamily: MedicareFonts.body,
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 15,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: MedicareColors.primary,
  },
  code: {
    fontFamily: MedicareFonts.mono,
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 19,
    fontVariant: ['tabular-nums'],
    color: MedicareColors.textPrimary,
  },
};

export const MedicareElevation: Record<'subtle' | 'medium' | 'large', ViewStyle> = {
  subtle: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  medium: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  large: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 6,
  },
};
