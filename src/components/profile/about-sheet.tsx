import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Linking, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

export function AboutSheet() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.onSurface }]}>About VeganFinds</Text>

      <View style={[styles.logoSection, { backgroundColor: colors.surfaceContainerLow }]}>
        <Image
          source={require('../../../assets/images/logo.png')}
          style={styles.logoImage}
          contentFit="contain"
        />
        <Text style={[styles.appName, { color: colors.onSurface }]}>VeganFinds</Text>
        <Text style={[styles.version, { color: colors.onSurfaceVariant }]}>Version 1.0.0</Text>
      </View>

      <Text style={[styles.description, { color: colors.onSurfaceVariant }]}>
        VeganFinds helps you discover vegan-friendly restaurants, scan menus for
        plant-based options, and connect with a community that shares your values.
      </Text>

      <View style={styles.links}>
        <Pressable
          style={({ pressed }) => [
            styles.linkRow,
            { opacity: pressed ? 0.7 : 1 },
          ]}
          onPress={() => Linking.openURL('https://veganfinds.app/terms')}
        >
          <MaterialIcons name="description" size={20} color={colors.primary} />
          <Text style={[styles.linkText, { color: colors.primary }]}>Terms of Service</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.linkRow,
            { opacity: pressed ? 0.7 : 1 },
          ]}
          onPress={() => Linking.openURL('https://veganfinds.app/privacy')}
        >
          <MaterialIcons name="privacy-tip" size={20} color={colors.primary} />
          <Text style={[styles.linkText, { color: colors.primary }]}>Privacy Policy</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.linkRow,
            { opacity: pressed ? 0.7 : 1 },
          ]}
          onPress={() => Linking.openURL('https://veganfinds.app')}
        >
          <MaterialIcons name="language" size={20} color={colors.primary} />
          <Text style={[styles.linkText, { color: colors.primary }]}>Website</Text>
        </Pressable>
      </View>

      <Text style={[styles.copyright, { color: colors.outline }]}>
        Made with care for the planet
      </Text>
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
  logoSection: {
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
    borderRadius: Radius.lg,
    marginBottom: Spacing['2xl'],
    gap: Spacing.sm,
  },
  logoImage: {
    width: 64,
    height: 64,
    borderRadius: Radius.md,
  },
  appName: {
    ...Typography.headlineMd,
  },
  version: {
    ...Typography.labelSm,
  },
  description: {
    ...Typography.bodyMd,
    textAlign: 'center',
    marginBottom: Spacing['2xl'],
  },
  links: {
    gap: Spacing.md,
    marginBottom: Spacing['2xl'],
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  linkText: {
    ...Typography.labelLg,
  },
  copyright: {
    ...Typography.labelSm,
    textAlign: 'center',
  },
});
