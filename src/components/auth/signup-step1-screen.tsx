import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
    OnboardingColors as Colors,
    OnboardingFonts as Fonts,
    OnboardingSpacing as Spacing,
    useOnboardingColors
} from '@/constants/onboarding-theme';

interface SignUpStep1Props {
  onNext: (data: { fullName: string; dob: string; location: string }) => void;
  onBack: () => void;
}

export function SignUpStep1Screen({ onNext, onBack }: SignUpStep1Props) {
  const insets = useSafeAreaInsets();
  const colors = useOnboardingColors();
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [location, setLocation] = useState('');
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [error, setError] = useState('');

  const handleNext = () => {
    setError('');
    if (!fullName.trim()) {
      setError('Full name is required');
      return;
    }
    if (!dob.trim()) {
      setError('Date of birth is required');
      return;
    }
    if (!location.trim()) {
      setError('Location is required');
      return;
    }
    onNext({ fullName: fullName.trim(), dob: dob.trim(), location: location.trim() });
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <Animated.View
        entering={FadeIn.duration(400)}
        style={[styles.header, { paddingTop: insets.top + Spacing.sm, backgroundColor: colors.surface + 'CC', borderBottomColor: colors.outlineVariant + '40' }]}
      >
        <View style={styles.headerLeft}>
          <Pressable onPress={onBack} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.primary }]}>VeganFinds</Text>
        </View>
        <View style={[styles.headerAvatar, { backgroundColor: colors.surfaceContainer }]}>
          <MaterialIcons name="person-outline" size={20} color={colors.onSurfaceVariant} />
        </View>
      </Animated.View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + Spacing.xl }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Step Indicator */}
        <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.stepIndicator}>
          <View>
            <Text style={[styles.stepTitle, { color: colors.primary }]}>Basic Profile</Text>
            <Text style={[styles.stepSubtitle, { color: colors.onSurfaceVariant }]}>Let's get to know you better.</Text>
          </View>
          <View style={styles.stepProgress}>
            <Text style={[styles.stepCount, { color: colors.primary }]}>1 of 2</Text>
            <View style={styles.progressBar}>
              <View style={styles.progressFill} />
            </View>
          </View>
        </Animated.View>

        {/* Form Card */}
        <Animated.View entering={FadeInDown.delay(200).duration(600)} style={[styles.formCard, { backgroundColor: colors.surfaceContainerLowest, borderColor: colors.outlineVariant + '1A' }]}>
          {/* Full Name */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.fieldLabel, { color: colors.onSurfaceVariant }]}>Full Name</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.surfaceContainerHigh }]}>
              <TextInput
                style={[styles.input, { color: colors.onSurface }]}
                placeholder="Jamie Doe"
                placeholderTextColor={colors.onSurfaceVariant + '80'}
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
              />
              <MaterialIcons name="person" size={20} color={colors.primary + '66'} />
            </View>
          </View>

          {/* Date of Birth */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.fieldLabel, { color: colors.onSurfaceVariant }]}>Date of Birth</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.surfaceContainerHigh }]}>
              <TextInput
                style={[styles.input, { color: colors.onSurface }]}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={colors.onSurfaceVariant + '80'}
                value={dob}
                onChangeText={(text) => {
                  // Auto-format: add slashes as user types
                  const cleaned = text.replace(/[^0-9]/g, '');
                  let formatted = cleaned;
                  if (cleaned.length > 2) {
                    formatted = cleaned.slice(0, 2) + '/' + cleaned.slice(2);
                  }
                  if (cleaned.length > 4) {
                    formatted = cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4) + '/' + cleaned.slice(4, 8);
                  }
                  setDob(formatted);
                }}
                keyboardType="number-pad"
                maxLength={10}
              />
              <MaterialIcons name="calendar-today" size={20} color={colors.primary + '66'} />
            </View>
          </View>

          {/* Location */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.fieldLabel, { color: colors.onSurfaceVariant }]}>Location</Text>
            <Pressable
              onPress={() => setShowLocationPicker(!showLocationPicker)}
              style={[styles.inputWrapper, { backgroundColor: colors.surfaceContainerHigh }]}
            >
              <Text style={[styles.locationText, { color: location ? colors.onSurface : colors.onSurfaceVariant + '80' }]}>
                {location || 'Select your city'}
              </Text>
              <MaterialIcons name={showLocationPicker ? 'expand-less' : 'expand-more'} size={20} color={colors.primary + '66'} />
            </Pressable>
            {showLocationPicker && (
              <View style={[styles.locationDropdown, { backgroundColor: colors.surfaceContainerLowest, borderColor: colors.outlineVariant }]}>
                {['Mumbai', 'Chennai', 'Bangalore', 'Delhi', 'Pune', 'Hyderabad', 'Kolkata', 'Pondicherry'].map((city) => (
                  <Pressable
                    key={city}
                    onPress={() => { setLocation(city); setShowLocationPicker(false); }}
                    style={[styles.locationOption, { backgroundColor: location === city ? colors.primaryContainer : 'transparent' }]}
                  >
                    <Text style={[styles.locationOptionText, { color: location === city ? colors.onPrimaryContainer : colors.onSurface }]}>
                      {city}
                    </Text>
                    {location === city && <MaterialIcons name="check" size={16} color={colors.onPrimaryContainer} />}
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          {/* Error */}
          {error ? (
            <Text style={{ color: '#ba1a1a', textAlign: 'center', fontSize: 13, marginBottom: 8 }}>{error}</Text>
          ) : null}

          {/* Next Button */}
          <Pressable
            onPress={handleNext}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.primaryButtonPressed,
            ]}
          >
            <Text style={styles.primaryButtonText}>Next Step</Text>
            <MaterialIcons name="arrow-forward" size={20} color={colors.onPrimary} />
          </Pressable>
        </Animated.View>

        {/* Decorative Images */}
        <Animated.View entering={FadeIn.delay(400).duration(800)} style={styles.decorativeGrid}>
          <View style={styles.decorativeImage}>
            <Image
              source={{
                uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuASV0OXyPZDfISuT3XpL3HKBHwwwEb2f_PfEz9cIDMOH77X5Qm9tUin5z1yBoXGcawP3VlEYsIXrj2pfnNQ8TItXL2Q7EH9mBBYT0t89hHz7gxZU2L54hqj90drxZe0ftvuQbit3i7WEq80YDlyAcpesnymfsKbGH8jEuPnxXRLtDjKcvAODc4L9hmjjnlRzy93KpRN2xR8rshWGqlozEynHLbhA0hEo-d6lMwxtaF-8fFX9W3v_50EfGSIIxOW_pcrrHvUBG60dhQ',
              }}
              style={styles.decorativeImg}
              contentFit="cover"
            />
          </View>
          <View style={styles.decorativeImage}>
            <Image
              source={{
                uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDWyGEHWaiI3w6PVaf0b9u3FhB4Jls-g_0avnwNCn3vZc4UMm4rAMwgVt3KtbMtoV23SKG1XVDYai1qNs093ARrzoI9fBqAjMUv-l5Q_-dcH8mFT5o3eZYB6o9SSR29oykJyT_C_7ICaXPuuBGBd5p8rVX3GpIw7i4Igwr4jWUFejjIPy5snunZW3CQwSa7XnLALJnfEhHGvLvWeXdusWeuR9A9ZTKXf_tsZAQyqWAyEbqCc2-ggYtEsSXbUtkRIrih3isKy7rWgy0',
              }}
              style={styles.decorativeImg}
              contentFit="cover"
            />
          </View>
        </Animated.View>

        {/* Legal */}
        <Text style={styles.legalText}>
          By continuing, you agree to our{' '}
          <Text style={styles.legalLink}>Terms of Service</Text> and{' '}
          <Text style={styles.legalLink}>Privacy Policy</Text>.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.containerMargin,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.surface + 'CC',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.outlineVariant + '40',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    ...Fonts.headlineMd,
    color: Colors.primary,
    letterSpacing: -0.5,
  },
  headerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: Spacing.containerMargin,
    paddingTop: Spacing.xl,
  },

  // Step Indicator
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xl,
  },
  stepTitle: {
    ...Fonts.headlineLgMobile,
    color: Colors.primary,
    letterSpacing: -0.5,
    marginBottom: Spacing.xs,
  },
  stepSubtitle: {
    ...Fonts.bodyMd,
    color: Colors.onSurfaceVariant,
  },
  stepProgress: {
    alignItems: 'flex-end',
  },
  stepCount: {
    ...Fonts.labelMd,
    color: Colors.primary,
    fontWeight: '700',
  },
  progressBar: {
    width: 96,
    height: 6,
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: 3,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: {
    width: '50%',
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },

  // Form Card
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: Spacing.lg,
    gap: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.outlineVariant + '1A',
    ...Platform.select({
      ios: {
        shadowColor: 'rgba(45, 90, 39, 0.04)',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 12,
      },
      android: { elevation: 4 },
      default: {},
    }),
  },

  // Fields
  fieldContainer: {
    gap: Spacing.base,
  },
  fieldLabel: {
    ...Fonts.labelMd,
    color: Colors.onSurfaceVariant,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: 12,
    height: 56,
    paddingHorizontal: Spacing.md,
  },
  input: {
    flex: 1,
    ...Fonts.bodyMd,
    color: Colors.onSurface,
    height: '100%',
  },
  locationDropdown: {
    marginTop: Spacing.sm,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: Spacing.xs,
    overflow: 'hidden',
  },
  locationText: {
    flex: 1,
    ...Fonts.bodyMd,
  },
  locationOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
  },
  locationOptionText: {
    ...Fonts.bodyMd,
  },

  // Primary Button
  primaryButton: {
    width: '100%',
    height: 56,
    backgroundColor: Colors.primary,
    borderRadius: 9999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.base,
    marginTop: Spacing.sm,
    ...Platform.select({
      ios: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
      },
      android: { elevation: 6 },
      default: {},
    }),
  },
  primaryButtonPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  primaryButtonText: {
    ...Fonts.labelMd,
    color: Colors.onPrimary,
    fontWeight: '700',
  },

  // Decorative
  decorativeGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.xl,
    opacity: 0.8,
  },
  decorativeImage: {
    flex: 1,
    aspectRatio: 4 / 3,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceContainerHigh,
  },
  decorativeImg: {
    width: '100%',
    height: '100%',
  },

  // Legal
  legalText: {
    ...Fonts.labelSm,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  legalLink: {
    color: Colors.primary,
    fontWeight: '700',
    textDecorationLine: 'underline',
    textDecorationColor: Colors.outlineVariant + '4D',
  },
});
