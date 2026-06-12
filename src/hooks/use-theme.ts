import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { Appearance, ColorSchemeName, useColorScheme } from 'react-native';

export type ThemeMode = 'system' | 'light' | 'dark';

const THEME_KEY = 'veganvibe_theme_mode';

export function useTheme() {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState<ThemeMode>('light');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then((stored) => {
      if (stored === 'light' || stored === 'dark' || stored === 'system') {
        setThemeMode(stored);
        if (stored !== 'system') {
          Appearance.setColorScheme(stored as ColorSchemeName);
        } else {
          Appearance.setColorScheme(undefined as unknown as ColorSchemeName);
        }
      } else {
        // No stored preference — default to light
        Appearance.setColorScheme('light' as ColorSchemeName);
      }
      setIsLoaded(true);
    });
  }, []);

  const setMode = useCallback((mode: ThemeMode) => {
    setThemeMode(mode);
    AsyncStorage.setItem(THEME_KEY, mode);
    if (mode === 'system') {
      Appearance.setColorScheme(undefined as unknown as ColorSchemeName);
    } else {
      Appearance.setColorScheme(mode as ColorSchemeName);
    }
  }, []);

  const activeScheme = themeMode === 'system' ? systemScheme : themeMode;

  return {
    themeMode,
    setThemeMode: setMode,
    activeScheme: activeScheme ?? 'light',
    isLoaded,
  };
}
