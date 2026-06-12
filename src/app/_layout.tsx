import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { Appearance, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AuthFlow } from '@/components/auth/auth-flow';
import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { AuthProvider, useAuth, useOnboarding, useTheme } from '@/hooks';

// Force light mode as default before stored preference loads
Appearance.setColorScheme('light');

function RootLayoutInner() {
  // This restores the saved theme preference on mount
  useTheme();
  const colorScheme = useColorScheme();
  const { hasCompletedOnboarding, completeOnboarding } = useOnboarding();
  const { isLoggedIn } = useAuth();

  // Show nothing while loading state
  if (hasCompletedOnboarding === null || isLoggedIn === null) {
    return null;
  }

  // If user has a token (logged in), skip everything and go to main app
  if (isLoggedIn) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="restaurant/[id]" />
            <Stack.Screen name="scan/[id]" />
            <Stack.Screen name="scan-camera" options={{ animation: 'slide_from_bottom' }} />
          </Stack>
        </ThemeProvider>
      </GestureHandlerRootView>
    );
  }

  // Onboarding (full-screen, no tabs, no auth)
  if (!hasCompletedOnboarding) {
    return (
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <OnboardingScreen onComplete={completeOnboarding} />
      </ThemeProvider>
    );
  }

  // Auth flow (after onboarding, before main app)
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthFlow />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutInner />
    </AuthProvider>
  );
}
