import { MaterialIcons } from '@expo/vector-icons';
import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
    Alert,
    Dimensions,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    useColorScheme,
    View
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
    AboutSheet,
    DietaryPreferencesSheet,
    EditProfileSheet,
    HelpSheet,
    NotificationsSheet,
    PrivacySheet,
    SavedRestaurantsSheet,
    ScanHistorySheet,
} from '@/components/profile';
import { Colors } from '@/constants/colors';
import { Shadows } from '@/constants/shadows';
import { Layout, Radius, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';
import { ThemeMode, useAuth, useTheme } from '@/hooks';
import { scansApi } from '@/lib/api';

type SheetType =
  | 'edit-profile'
  | 'notifications'
  | 'dietary'
  | 'scan-history'
  | 'saved'
  | 'privacy'
  | 'help'
  | 'about'
  | null;

interface SettingsItem {
  id: SheetType;
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  subtitle?: string;
  disabled?: boolean;
}

const SCREEN_HEIGHT = Dimensions.get('window').height;

const SETTINGS_ITEMS: SettingsItem[] = [
  { id: 'edit-profile', icon: 'edit', label: 'Edit Profile', subtitle: 'Name, photo, bio' },
  { id: 'notifications', icon: 'notifications-none', label: 'Notifications', subtitle: 'Push, email preferences' },
  { id: 'dietary', icon: 'favorite-border', label: 'Dietary Preferences', subtitle: 'Vegan, allergies, restrictions' },
  { id: 'scan-history', icon: 'history', label: 'Scan History', subtitle: 'Coming soon', disabled: true },
  { id: 'saved', icon: 'star-border', label: 'Saved Restaurants', subtitle: 'Coming soon', disabled: true },
  { id: 'privacy', icon: 'shield', label: 'Privacy & Security' },
  { id: 'help', icon: 'help-outline', label: 'Help & Support' },
  { id: 'about', icon: 'info-outline', label: 'About VeganFinds' },
];

function getInitials(name?: string | null): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return parts[0].substring(0, 2).toUpperCase();
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const { logout, user } = useAuth();
  const { themeMode, setThemeMode } = useTheme();
  const [scanCount, setScanCount] = useState(0);

  useEffect(() => {
    scansApi.getHistory(1, 1).then(res => setScanCount(res.total)).catch(() => {});
  }, []);

  const bottomSheetRef = useRef<BottomSheet>(null);
  const [activeSheet, setActiveSheet] = useState<SheetType>(null);

  const openSheet = useCallback((type: SheetType) => {
    setActiveSheet(type);
    setTimeout(() => {
      bottomSheetRef.current?.expand();
    }, 50);
  }, []);

  const closeSheet = useCallback(() => {
    bottomSheetRef.current?.close();
  }, []);

  const handleSheetChange = useCallback((index: number) => {
    if (index === -1) {
      setActiveSheet(null);
    }
  }, []);

  const handleLogout = useCallback(() => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: logout },
    ]);
  }, [logout]);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
      />
    ),
    []
  );

  const renderSheetContent = () => {
    switch (activeSheet) {
      case 'edit-profile':
        return (
          <EditProfileSheet
            onSave={(data) => {
              closeSheet();
              Alert.alert('Profile Updated', `Name: ${data.name}`);
            }}
          />
        );
      case 'notifications':
        return (
          <NotificationsSheet
            onSave={() => {
              closeSheet();
              Alert.alert('Saved', 'Notification preferences updated');
            }}
          />
        );
      case 'dietary':
        return (
          <DietaryPreferencesSheet
            onSave={(selected) => {
              closeSheet();
              Alert.alert('Saved', `${selected.length} preferences selected`);
            }}
          />
        );
      case 'scan-history':
        return <ScanHistorySheet />;
      case 'saved':
        return <SavedRestaurantsSheet />;
      case 'privacy':
        return (
          <PrivacySheet
            onSave={() => {
              closeSheet();
              Alert.alert('Saved', 'Privacy settings updated');
            }}
          />
        );
      case 'help':
        return <HelpSheet />;
      case 'about':
        return <AboutSheet />;
      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <Animated.View
          entering={FadeInDown.duration(400)}
          style={[styles.profileHeader, { paddingTop: insets.top + Spacing['2xl'] }]}
        >
          <View style={[styles.avatarContainer, { backgroundColor: colors.primaryContainer }, Shadows.md]}>
            <Text style={[styles.avatarInitials, { color: colors.onPrimaryContainer }]}>
              {getInitials(user?.name)}
            </Text>
            <View style={styles.avatarLeaf}>
              <MaterialIcons name="eco" size={16} color={colors.primary} />
            </View>
          </View>
          <Text style={[styles.userName, { color: colors.onSurface }]}>
            {user?.name ?? 'User'}
          </Text>
          <Text style={[styles.userEmail, { color: colors.onSurfaceVariant }]}>
            {user?.email ?? ''}
          </Text>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: colors.primary }]}>{scanCount}</Text>
              <Text style={[styles.statLabel, { color: colors.onSurfaceVariant }]}>Scans</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.outlineVariant }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: colors.primary }]}>0</Text>
              <Text style={[styles.statLabel, { color: colors.onSurfaceVariant }]}>Saved</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.outlineVariant }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: colors.primary }]}>0</Text>
              <Text style={[styles.statLabel, { color: colors.onSurfaceVariant }]}>Verified</Text>
            </View>
          </View>
        </Animated.View>

        {/* Divider */}
        <View style={[styles.hr, { backgroundColor: colors.outlineVariant }]} />

        {/* Settings List */}
        <Animated.View
          entering={FadeInDown.delay(150).duration(400)}
          style={styles.settingsSection}
        >
          {SETTINGS_ITEMS.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => !item.disabled && openSheet(item.id)}
              disabled={item.disabled}
              style={({ pressed }) => [
                styles.settingsItem,
                { backgroundColor: pressed && !item.disabled ? colors.surfaceContainerLow : 'transparent', opacity: item.disabled ? 0.5 : 1 },
              ]}
            >
              <View
                style={[styles.settingsIcon, { backgroundColor: colors.surfaceContainerLow }]}
              >
                <MaterialIcons name={item.icon} size={22} color={item.disabled ? colors.outline : colors.primary} />
              </View>
              <View style={styles.settingsContent}>
                <Text style={[styles.settingsLabel, { color: item.disabled ? colors.outline : colors.onSurface }]}>
                  {item.label}
                </Text>
                {item.subtitle && (
                  <Text style={[styles.settingsSubtitle, { color: colors.onSurfaceVariant }]}>
                    {item.subtitle}
                  </Text>
                )}
              </View>
              {item.disabled ? (
                <View style={[styles.comingSoonBadge, { backgroundColor: colors.surfaceContainerHigh }]}>
                  <Text style={[styles.comingSoonText, { color: colors.outline }]}>Soon</Text>
                </View>
              ) : (
                <MaterialIcons name="chevron-right" size={20} color={colors.outline} />
              )}
            </Pressable>
          ))}
        </Animated.View>

        {/* Appearance */}
        <Animated.View
          entering={FadeInDown.delay(200).duration(400)}
          style={styles.settingsSection}
        >
          <View style={styles.settingsItem}>
            <View
              style={[styles.settingsIcon, { backgroundColor: colors.surfaceContainerLow }]}
            >
              <MaterialIcons name="dark-mode" size={22} color={colors.primary} />
            </View>
            <View style={styles.settingsContent}>
              <Text style={[styles.settingsLabel, { color: colors.onSurface }]}>
                Appearance
              </Text>
            </View>
          </View>
          <View style={styles.themeToggleRow}>
            {(['system', 'light', 'dark'] as ThemeMode[]).map((mode) => (
              <Pressable
                key={mode}
                onPress={() => setThemeMode(mode)}
                style={[
                  styles.themeOption,
                  {
                    backgroundColor:
                      themeMode === mode
                        ? colors.primaryContainer
                        : colors.surfaceContainerHigh,
                  },
                ]}
              >
                <MaterialIcons
                  name={
                    mode === 'system'
                      ? 'settings-brightness'
                      : mode === 'light'
                        ? 'light-mode'
                        : 'dark-mode'
                  }
                  size={18}
                  color={
                    themeMode === mode
                      ? colors.onPrimaryContainer
                      : colors.onSurfaceVariant
                  }
                />
                <Text
                  style={[
                    styles.themeOptionText,
                    {
                      color:
                        themeMode === mode
                          ? colors.onPrimaryContainer
                          : colors.onSurfaceVariant,
                    },
                  ]}
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>

        {/* Logout */}
        <Animated.View
          entering={FadeInDown.delay(250).duration(400)}
          style={styles.logoutSection}
        >
          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => [
              styles.logoutButton,
              { borderColor: colors.error },
              pressed && { opacity: 0.8 },
            ]}
          >
            <MaterialIcons name="logout" size={20} color={colors.error} />
            <Text style={[styles.logoutText, { color: colors.error }]}>Log Out</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>

      {/* Bottom Sheet */}
      <BottomSheet
        ref={bottomSheetRef}
        index={-1}
        enableDynamicSizing
        maxDynamicContentSize={SCREEN_HEIGHT * 0.85}
        onChange={handleSheetChange}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: colors.surfaceContainer }}
        handleIndicatorStyle={{ backgroundColor: colors.outline }}
        bottomInset={Platform.OS === 'ios' ? 80 : 64}
      >
        <BottomSheetScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Platform.OS === 'ios' ? 80 : 64 }}>
          {renderSheetContent()}
        </BottomSheetScrollView>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  profileHeader: {
    alignItems: 'center',
    paddingHorizontal: Layout.containerMargin,
    paddingBottom: Spacing['3xl'],
  },
  avatarContainer: {
    width: 88,
    height: 88,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    position: 'relative',
  },
  avatarInitials: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: 1,
  },
  avatarLeaf: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    ...Typography.headlineMd,
  },
  userEmail: {
    ...Typography.labelMd,
    marginTop: Spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing['2xl'],
    gap: Spacing['2xl'],
  },
  statItem: {
    alignItems: 'center',
    gap: Spacing.xxs,
  },
  statNumber: {
    ...Typography.headlineMd,
  },
  statLabel: {
    ...Typography.labelSm,
  },
  statDivider: {
    width: 1,
    height: 32,
  },
  hr: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: Layout.containerMargin,
    marginBottom: Spacing.md,
  },
  settingsSection: {
    paddingHorizontal: Layout.containerMargin,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.md,
    gap: Spacing.md,
  },
  settingsIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsContent: {
    flex: 1,
    gap: Spacing.xxs,
  },
  settingsLabel: {
    ...Typography.labelLg,
  },
  settingsSubtitle: {
    ...Typography.labelSm,
  },
  comingSoonBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.xs,
  },
  comingSoonText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  themeToggleRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
  },
  themeOptionText: {
    ...Typography.labelSm,
  },
  logoutSection: {
    paddingHorizontal: Layout.containerMargin,
    marginTop: Spacing['3xl'],
    alignItems: 'center',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing['3xl'],
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    borderWidth: 1.5,
  },
  logoutText: {
    ...Typography.labelMd,
  },
});
