/**
 * VeganFinds Onboarding Design Tokens
 *
 * Scheme-aware color tokens for onboarding and auth screens.
 * Use the hook useOnboardingColors() in components, or import
 * OnboardingFonts/OnboardingSpacing directly (they're scheme-independent).
 */

import { useColorScheme } from 'react-native';

import { Colors } from './colors';
import { Layout, Spacing as SpacingTokens } from './spacing';
import { Typography } from './typography';

/** Returns scheme-aware colors for onboarding/auth screens */
export function useOnboardingColors() {
  const scheme = useColorScheme();
  return Colors[scheme === 'dark' ? 'dark' : 'light'];
}

/** @deprecated Use useOnboardingColors() for scheme-aware colors */
export const OnboardingColors = Colors.light;

/** Returns 'light' | 'dark' for conditional styling */
export function useOnboardingScheme() {
  const scheme = useColorScheme();
  return scheme === 'dark' ? 'dark' : 'light';
}

export const OnboardingFonts = {
  headlineLgMobile: Typography.headlineLgMobile,
  headlineMd: Typography.headlineMd,
  bodyMd: Typography.bodyMd,
  bodyLg: Typography.bodyLg,
  labelMd: Typography.labelMd,
  labelSm: Typography.labelSm,
} as const;

export const OnboardingSpacing = {
  xs: SpacingTokens.xs,
  base: SpacingTokens.sm,
  sm: SpacingTokens.md,
  md: SpacingTokens.lg,
  gutter: Layout.gutter,
  containerMargin: Layout.containerMargin,
  lg: SpacingTokens['2xl'],
  xl: SpacingTokens['3xl'],
} as const;
