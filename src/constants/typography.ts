/**
 * VeganFinds Design System - Typography Tokens
 *
 * Based on Material Design 3 type scale.
 * Maps to Plus Jakarta Sans (headlines) and Be Vietnam Pro (body/labels).
 */

import { Platform, TextStyle } from 'react-native';

export const FontFamily = Platform.select({
  ios: {
    sans: 'System',
    mono: 'Menlo',
  },
  android: {
    sans: 'Roboto',
    mono: 'monospace',
  },
  default: {
    sans: 'System',
    mono: 'monospace',
  },
  web: {
    sans: 'Plus Jakarta Sans, Be Vietnam Pro, system-ui, sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  },
});

/**
 * Type scale following Material Design 3 conventions.
 * Use these directly in StyleSheet definitions.
 */
export const Typography = {
  displayLg: {
    fontSize: 57,
    lineHeight: 64,
    fontWeight: '400',
    letterSpacing: -0.25,
  } as TextStyle,

  displayMd: {
    fontSize: 45,
    lineHeight: 52,
    fontWeight: '400',
  } as TextStyle,

  displaySm: {
    fontSize: 36,
    lineHeight: 44,
    fontWeight: '400',
  } as TextStyle,

  headlineXl: {
    fontSize: 40,
    lineHeight: 48,
    fontWeight: '700',
    letterSpacing: -0.4,
  } as TextStyle,

  headlineLg: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '700',
    letterSpacing: -0.64,
  } as TextStyle,

  headlineLgMobile: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '700',
  } as TextStyle,

  headlineMd: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '600',
  } as TextStyle,

  headlineSm: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
  } as TextStyle,

  bodyLg: {
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '400',
  } as TextStyle,

  bodyMd: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
  } as TextStyle,

  bodySm: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  } as TextStyle,

  labelLg: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
    letterSpacing: 0.1,
  } as TextStyle,

  labelMd: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    letterSpacing: 0.14,
  } as TextStyle,

  labelSm: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  } as TextStyle,
} as const;
