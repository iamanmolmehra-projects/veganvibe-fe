import { useCallback, useState } from 'react';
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

interface NotificationsSheetProps {
  onSave: (prefs: NotificationPrefs) => void;
}

interface NotificationPrefs {
  pushEnabled: boolean;
  emailEnabled: boolean;
  scanAlerts: boolean;
  promotions: boolean;
}

export function NotificationsSheet({ onSave }: NotificationsSheetProps) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  const [prefs, setPrefs] = useState<NotificationPrefs>({
    pushEnabled: true,
    emailEnabled: true,
    scanAlerts: true,
    promotions: false,
  });

  const toggle = (key: keyof NotificationPrefs) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = useCallback(() => {
    onSave(prefs);
  }, [prefs, onSave]);

  const renderToggle = (label: string, subtitle: string, key: keyof NotificationPrefs) => (
    <View style={styles.row} key={key}>
      <View style={styles.rowContent}>
        <Text style={[styles.rowLabel, { color: colors.onSurface }]}>{label}</Text>
        <Text style={[styles.rowSubtitle, { color: colors.onSurfaceVariant }]}>{subtitle}</Text>
      </View>
      <Switch
        value={prefs[key]}
        onValueChange={() => toggle(key)}
        trackColor={{ false: colors.outlineVariant, true: colors.primaryContainer }}
        thumbColor={prefs[key] ? colors.primary : colors.outline}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.onSurface }]}>Notifications</Text>

      {renderToggle('Push Notifications', 'Receive alerts on your device', 'pushEnabled')}
      {renderToggle('Email Notifications', 'Weekly digest and updates', 'emailEnabled')}
      {renderToggle('Scan Alerts', 'Get notified about scan results', 'scanAlerts')}
      {renderToggle('Promotions', 'Deals from vegan restaurants', 'promotions')}

      <Pressable
        style={({ pressed }) => [
          styles.saveButton,
          { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
        ]}
        onPress={handleSave}
      >
        <Text style={[styles.saveButtonText, { color: colors.onPrimary }]}>
          Save Preferences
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
