/**
 * VeganFinds Design System - Color Tokens
 *
 * Material Design 3 color system.
 * Single source of truth for all colors in the app.
 * Use these tokens everywhere instead of hardcoded hex values.
 */

export const Colors = {
  light: {
    // Primary
    primary: '#154212',
    primaryContainer: '#2d5a27',
    onPrimary: '#ffffff',
    onPrimaryContainer: '#9dd090',
    primaryFixed: '#bcf0ae',
    primaryFixedDim: '#a1d494',

    // Secondary
    secondary: '#5e5e5c',
    secondaryContainer: '#e1dfdc',
    onSecondary: '#ffffff',
    onSecondaryContainer: '#636360',

    // Tertiary
    tertiary: '#234100',
    tertiaryContainer: '#325a00',
    onTertiaryContainer: '#9ad35e',
    tertiaryFixedDim: '#9dd761',

    // Surface
    surface: '#fbf9f8',
    surfaceBright: '#fbf9f8',
    surfaceDim: '#dbd9d9',
    surfaceContainer: '#efeded',
    surfaceContainerLow: '#f5f3f3',
    surfaceContainerHigh: '#eae8e7',
    surfaceContainerHighest: '#e4e2e2',
    surfaceContainerLowest: '#ffffff',
    surfaceVariant: '#e4e2e2',
    surfaceTint: '#3b6934',

    // On Surface
    onSurface: '#1b1c1c',
    onSurfaceVariant: '#42493e',

    // Background
    background: '#fbf9f8',
    onBackground: '#1b1c1c',

    // Outline
    outline: '#72796e',
    outlineVariant: '#c2c9bb',

    // Error
    error: '#ba1a1a',
    errorContainer: '#ffdad6',
    onError: '#ffffff',
    onErrorContainer: '#93000a',

    // Inverse
    inverseSurface: '#303030',
    inverseOnSurface: '#f2f0f0',
    inversePrimary: '#a1d494',
  },
  dark: {
    // Primary
    primary: '#a1d494',
    primaryContainer: '#23501e',
    onPrimary: '#002201',
    onPrimaryContainer: '#bcf0ae',
    primaryFixed: '#bcf0ae',
    primaryFixedDim: '#a1d494',

    // Secondary
    secondary: '#c8c6c3',
    secondaryContainer: '#474744',
    onSecondary: '#1b1c1a',
    onSecondaryContainer: '#e4e2de',

    // Tertiary
    tertiary: '#9dd761',
    tertiaryContainer: '#2c5000',
    onTertiaryContainer: '#b8f47a',
    tertiaryFixedDim: '#9dd761',

    // Surface
    surface: '#131313',
    surfaceBright: '#393939',
    surfaceDim: '#131313',
    surfaceContainer: '#1f1f1f',
    surfaceContainerLow: '#1b1c1c',
    surfaceContainerHigh: '#2a2a2a',
    surfaceContainerHighest: '#353535',
    surfaceContainerLowest: '#0e0e0e',
    surfaceVariant: '#42493e',
    surfaceTint: '#a1d494',

    // On Surface
    onSurface: '#e4e2e2',
    onSurfaceVariant: '#c2c9bb',

    // Background
    background: '#131313',
    onBackground: '#e4e2e2',

    // Outline
    outline: '#8c9388',
    outlineVariant: '#42493e',

    // Error
    error: '#ffb4ab',
    errorContainer: '#93000a',
    onError: '#690005',
    onErrorContainer: '#ffdad6',

    // Inverse
    inverseSurface: '#e4e2e2',
    inverseOnSurface: '#303030',
    inversePrimary: '#154212',
  },
} as const;

export type ColorScheme = keyof typeof Colors;
export type ColorToken = keyof typeof Colors.light;
