import { useState } from 'react';
import {
    Pressable,
    StyleSheet,
    Switch,
    Text,
    useColorScheme,
    View,
} from 'react-native';

import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

interface PrivacySheetProps {
  onSave: () => void;
}

export function PrivacySheet({ onSave }: PrivacySheetProps) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  const [analytics, setAnalytics] = useState(true);
  const [locationSharing, setLocationSharing] = useState(true);
  const [profileVisible, setProfileVisible] = useState(true);

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.onSurface }]}>Privacy & Security</Text>

      <View style={styles.row}>
        <View style={styles.rowContent}>
          <Text style={[styles.rowLabel, { color: colors.onSurface }]}>Analytics</Text>
          <Text style={[styles.rowSubtitle, { color: colors.onSurfaceVariant }]}>
            Help improve the app with usage data
          </Text>
        </View>
        <Switch
          value={analytics}
          onValueChange={setAnalytics}
          trackColor={{ false: colors.outlineVariant, true: colors.primaryContainer }}
          thumbColor={analytics ? colors.primary : colors.outline}
        />
      </View>

      <View style={styles.row}>
        <View style={styles.rowContent}>
          <Text style={[styles.rowLabel, { color: colors.onSurface }]}>Location Sharing</Text>
          <Text style={[styles.rowSubtitle, { color: colors.onSurfaceVariant }]}>
            Share location for nearby restaurants
          </Text>
        </View>
        <Switch
          value={locationSharing}
          onValueChange={setLocationSharing}
          trackColor={{ false: colors.outlineVariant, true: colors.primaryContainer }}
          thumbColor={locationSharing ? colors.primary : colors.outline}
        />
      </View>

      <View style={styles.row}>
        <View style={styles.rowContent}>
          <Text style={[styles.rowLabel, { color: colors.onSurface }]}>Public Profile</Text>
          <Text style={[styles.rowSubtitle, { color: colors.onSurfaceVariant }]}>
            Others can see your reviews and saves
          </Text>
        </View>
        <Switch
          value={profileVisible}
          onValueChange={setProfileVisible}
          trackColor={{ false: colors.outlineVariant, true: colors.primaryContainer }}
          thumbColor={profileVisible ? colors.primary : colors.outline}
        />
      </View>

      <View style={[styles.divider, { backgroundColor: colors.outlineVariant }]} />

      <Pressable
        style={[styles.dangerRow]}
        onPress={() => {/* Would show confirmation */}}
      >
        <Text style={[styles.dangerText, { color: colors.error }]}>Delete Account</Text>
        <Text style={[styles.rowSubtitle, { color: colors.onSurfaceVariant }]}>
          Permanently remove your data
        </Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.saveButton,
          { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
        ]}
        onPress={onSave}
      >
        <Text style={[styles.saveButtonText, { color: colors.onPrimary }]}>
          Save Settings
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing['2xl'],
    paddingBottom: Spacing['3xl'],
  },
  title: {
    ...Typography.headlineSm,
    textAlign: 'center',
    marginBottom: Spacing['2xl'],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  rowContent: {
    flex: 1,
    gap: Spacing.xxs,
  },
  rowLabel: {
    ...Typography.labelLg,
  },
  rowSubtitle: {
    ...Typography.labelSm,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.lg,
  },
  dangerRow: {
    paddingVertical: Spacing.md,
    gap: Spacing.xxs,
  },
  dangerText: {
    ...Typography.labelLg,
  },
  saveButton: {
    marginTop: Spacing['2xl'],
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
  },
  saveButtonText: {
    ...Typography.labelLg,
  },
});
