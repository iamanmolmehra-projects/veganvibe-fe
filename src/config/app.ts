/**
 * App Configuration
 *
 * Feature flags, app-wide constants, and configuration.
 */

export const APP_CONFIG = {
  name: 'VeganFinds',
  version: '1.0.0',

  /** Feature flags */
  features: {
    enableRazorpay: false,
    enableAIScanner: true,
    enableSocialLogin: true,
    enablePushNotifications: false,
  },

  /** Storage keys */
  storageKeys: {
    authToken: 'veganvibe_auth_token',
    refreshToken: 'veganvibe_refresh_token',
    onboardingComplete: 'veganvibe_onboarding_complete',
    isLoggedIn: 'veganvibe_auth_logged_in',
    userPreferences: 'veganvibe_user_prefs',
  },
} as const;
