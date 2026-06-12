import { MaterialIcons } from '@expo/vector-icons';
import { Linking, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

const HELP_ITEMS = [
  {
    id: 'faq',
    icon: 'help' as const,
    label: 'FAQ',
    subtitle: 'Frequently asked questions',
  },
  {
    id: 'contact',
    icon: 'email' as const,
    label: 'Contact Support',
    subtitle: 'support@veganfinds.app',
  },
  {
    id: 'feedback',
    icon: 'rate-review' as const,
    label: 'Send Feedback',
    subtitle: 'Help us improve',
  },
  {
    id: 'report',
    icon: 'bug-report' as const,
    label: 'Report a Bug',
    subtitle: 'Let us know what went wrong',
  },
];

export function HelpSheet() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  const handlePress = (id: string) => {
    if (id === 'contact') {
      Linking.openURL('mailto:support@veganfinds.app');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.onSurface }]}>Help & Support</Text>

      {HELP_ITEMS.map((item) => (
        <Pressable
          key={item.id}
          style={({ pressed }) => [
            styles.row,
            { backgroundColor: pressed ? colors.surfaceContainerLow : 'transparent' },
          ]}
          onPress={() => handlePress(item.id)}
        >
          <View style={[styles.iconWrapper, { backgroundColor: colors.surfaceContainerLow }]}>
            <MaterialIcons name={item.icon} size={20} color={colors.primary} />
          </View>
          <View style={styles.rowContent}>
            <Text style={[styles.rowLabel, { color: colors.onSurface }]}>{item.label}</Text>
            <Text style={[styles.rowSubtitle, { color: colors.onSurfaceVariant }]}>
              {item.subtitle}
            </Text>
          </View>
          <MaterialIcons name="chevron-right" size={20} color={colors.outline} />
        </Pressable>
      ))}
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
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.md,
    gap: Spacing.md,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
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
});
