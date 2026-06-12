import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    useColorScheme,
    View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';
import { Shadows } from '@/constants/shadows';
import { Layout, Radius, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

interface SubscriptionScreenProps {
  onContinue: () => void;
}

const FEATURES = [
  'Unlimited menu scanning',
  'Ad-free experience',
  'Verified Vegan Recommendations',
  'Priority community support',
  'Early access to new features',
];

export function SubscriptionScreen({ onContinue }: SubscriptionScreenProps) {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const [trialActive, setTrialActive] = useState(false);

  const handleTrialToggle = useCallback(() => {
    setTrialActive((prev) => !prev);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + Spacing['2xl'], paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
          <Text style={[styles.title, { color: colors.onSurface }]}>
            Choose Your Plan
          </Text>
          <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
            Unlock hassle-free vegan eating
          </Text>
        </Animated.View>

        {/* Plan Card */}
        <Animated.View entering={FadeInDown.delay(150).duration(400)}>
          <View style={[styles.planCard, { backgroundColor: colors.surfaceContainerLowest }, Shadows.md]}>
            {/* Plan header */}
            <View style={styles.planHeader}>
              <View>
                <View style={[styles.badge, { backgroundColor: colors.primaryFixed }]}>
                  <Text style={[styles.badgeText, { color: colors.onPrimaryContainer }]}>
                    MOST POPULAR
                  </Text>
                </View>
                <Text style={[styles.planName, { color: colors.onSurface }]}>
                  Basic Monthly
                </Text>
              </View>
              <View style={styles.priceBlock}>
                <Text style={[styles.price, { color: colors.primary }]}>₹149</Text>
                <Text style={[styles.pricePeriod, { color: colors.onSurfaceVariant }]}>
                  per month
                </Text>
              </View>
            </View>

            {/* Divider */}
            <View style={[styles.divider, { backgroundColor: colors.outlineVariant + '20' }]} />

            {/* Features */}
            <View style={styles.featuresList}>
              {FEATURES.map((feature, index) => (
                <Animated.View
                  key={feature}
                  entering={FadeInDown.delay(200 + index * 60).duration(300)}
                  style={styles.featureRow}
                >
                  <MaterialIcons name="check-circle" size={22} color={colors.primary} />
                  <Text style={[styles.featureText, { color: colors.onSurfaceVariant }]}>
                    {feature}
                  </Text>
                </Animated.View>
              ))}
            </View>

            {/* Trial Toggle */}
            <Animated.View entering={FadeInDown.delay(500).duration(400)} style={styles.trialSection}>
              <Pressable
                onPress={handleTrialToggle}
                style={[
                  styles.trialButton,
                  {
                    backgroundColor: trialActive ? colors.primary : 'transparent',
                    borderColor: colors.primary,
                  },
                ]}
              >
                <MaterialIcons
                  name={trialActive ? 'check' : 'auto-awesome'}
                  size={20}
                  color={trialActive ? colors.onPrimary : colors.primary}
                />
                <Text
                  style={[
                    styles.trialButtonText,
                    { color: trialActive ? colors.onPrimary : colors.primary },
                  ]}
                >
                  {trialActive ? 'Trial Activated' : 'Start 2-Week Free Trial'}
                </Text>
              </Pressable>
              <Text style={[styles.trialNote, { color: colors.onSurfaceVariant }]}>
                No commitment. Cancel anytime.
              </Text>
            </Animated.View>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={[styles.bottomCTA, { paddingBottom: insets.bottom + Spacing.lg, backgroundColor: colors.background }]}>
        <Pressable
          onPress={onContinue}
          style={({ pressed }) => [
            styles.ctaButton,
            { backgroundColor: colors.primaryContainer, opacity: pressed ? 0.9 : 1 },
          ]}
        >
          <Text style={[styles.ctaButtonText, { color: colors.onPrimaryContainer }]}>
            Start Free Trial
          </Text>
          <MaterialIcons name="arrow-forward" size={20} color={colors.onPrimaryContainer} />
        </Pressable>
        <Text style={[styles.legalText, { color: colors.onSurfaceVariant + '99' }]}>
          By continuing, you agree to VeganFinds' Terms of Service and Privacy Policy.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Layout.containerMargin,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing['3xl'],
  },
  title: {
    ...Typography.headlineLgMobile,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    ...Typography.bodyMd,
  },
  planCard: {
    borderRadius: Radius['2xl'],
    padding: Spacing['2xl'],
    gap: Spacing.lg,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  badge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    marginBottom: Spacing.sm,
  },
  badgeText: {
    ...Typography.labelSm,
  },
  planName: {
    ...Typography.headlineMd,
  },
  priceBlock: {
    alignItems: 'flex-end',
  },
  price: {
    ...Typography.headlineMd,
  },
  pricePeriod: {
    ...Typography.labelMd,
  },
  divider: {
    height: 1,
  },
  featuresList: {
    gap: Spacing.lg,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  featureText: {
    ...Typography.bodyMd,
    flex: 1,
  },
  trialSection: {
    marginTop: Spacing.sm,
    gap: Spacing.sm,
  },
  trialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: Radius.xl,
    borderWidth: 1.5,
  },
  trialButtonText: {
    ...Typography.labelMd,
    fontWeight: '600',
  },
  trialNote: {
    ...Typography.labelSm,
    textAlign: 'center',
  },
  bottomCTA: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Layout.containerMargin,
    paddingTop: Spacing.lg,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 56,
    borderRadius: Radius.xl,
    ...Shadows.primary,
  },
  ctaButtonText: {
    ...Typography.labelLg,
    fontWeight: '700',
  },
  legalText: {
    ...Typography.labelSm,
    textAlign: 'center',
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
});
