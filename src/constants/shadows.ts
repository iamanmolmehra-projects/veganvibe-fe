/**
 * VeganFinds Design System - Shadow/Elevation Tokens
 *
 * Platform-aware shadow definitions.
 */

import { Platform, ViewStyle } from 'react-native';

export const Shadows = {
  sm: Platform.select<ViewStyle>({
    ios: {
      shadowColor: 'rgba(45, 90, 39, 0.04)',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 1,
      shadowRadius: 8,
    },
    android: {
      elevation: 2,
    },
    default: {},
  })!,

  md: Platform.select<ViewStyle>({
    ios: {
      shadowColor: 'rgba(45, 90, 39, 0.06)',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 12,
    },
    android: {
      elevation: 4,
    },
    default: {},
  })!,

  lg: Platform.select<ViewStyle>({
    ios: {
      shadowColor: 'rgba(45, 90, 39, 0.08)',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 1,
      shadowRadius: 24,
    },
    android: {
      elevation: 8,
    },
    default: {},
  })!,

  xl: Platform.select<ViewStyle>({
    ios: {
      shadowColor: 'rgba(45, 90, 39, 0.12)',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 1,
      shadowRadius: 32,
    },
    android: {
      elevation: 12,
    },
    default: {},
  })!,

  /** Primary-tinted shadow for CTA buttons */
  primary: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#154212',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 12,
    },
    android: {
      elevation: 6,
    },
    default: {},
  })!,
} as const;
