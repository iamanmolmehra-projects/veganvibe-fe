/**
 * VeganFinds Design System - Spacing & Layout Tokens
 *
 * Consistent spacing scale used throughout the app.
 * Based on an 4px base unit.
 */

import { Platform } from 'react-native';

/** Base spacing scale (4px increments) */
export const Spacing = {
  /** 2px */
  xxs: 2,
  /** 4px */
  xs: 4,
  /** 8px */
  sm: 8,
  /** 12px */
  md: 12,
  /** 16px */
  lg: 16,
  /** 20px */
  xl: 20,
  /** 24px */
  '2xl': 24,
  /** 32px */
  '3xl': 32,
  /** 40px */
  '4xl': 40,
  /** 48px */
  '5xl': 48,
  /** 64px */
  '6xl': 64,
} as const;

/** Layout-specific constants */
export const Layout = {
  /** Standard horizontal page margin */
  containerMargin: 20,
  /** Gutter between grid items */
  gutter: 16,
  /** Maximum content width for tablets/web */
  maxContentWidth: 800,
  /** Bottom tab bar inset */
  bottomTabInset: Platform.select({ ios: 50, android: 80 }) ?? 0,
} as const;

/** Border radius scale */
export const Radius = {
  /** 4px */
  xs: 4,
  /** 8px */
  sm: 8,
  /** 12px */
  md: 12,
  /** 16px */
  lg: 16,
  /** 20px */
  xl: 20,
  /** 24px */
  '2xl': 24,
  /** 32px */
  '3xl': 32,
  /** 9999px - pill shape */
  full: 9999,
} as const;
