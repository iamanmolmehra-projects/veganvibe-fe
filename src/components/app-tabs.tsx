import { MaterialIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import { Platform, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const insets = useSafeAreaInsets();

  const bottomInset = insets.bottom;
  const tabBarHeight = Platform.OS === 'ios' ? 56 + bottomInset : 64 + bottomInset;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: tabBarHeight,
          backgroundColor: colors.surfaceContainerLowest,
          borderTopWidth: 0,
          paddingBottom: bottomInset + Spacing.xs,
          paddingTop: Spacing.sm,
          paddingHorizontal: Spacing.lg,
          ...Platform.select({
            ios: {
              shadowColor: 'rgba(0,0,0,0.08)',
              shadowOffset: { width: 0, height: -4 },
              shadowOpacity: 1,
              shadowRadius: 12,
            },
            android: { elevation: 8 },
          }),
        },
        tabBarItemStyle: {
          paddingVertical: Spacing.xs,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.outline,
        tabBarLabelStyle: {
          ...Typography.labelSm,
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, focused }) => (
            <MaterialIcons
              name={focused ? 'explore' : 'explore'}
              size={24}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="scanned"
        options={{
          title: 'Scanned',
          tabBarIcon: ({ color }) => (
            <MaterialIcons name="document-scanner" size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <MaterialIcons
              name={focused ? 'person' : 'person-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
