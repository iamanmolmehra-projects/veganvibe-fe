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

interface SignUpStep2Props {
  onCreateAccount: (email: string, phone: string, password: string) => Promise<void>;
  onBack: () => void;
}

function PasswordCheck({ met, label }: { met: boolean; label: string }) {
  return (
    <View style={styles.checkRow}>
      <MaterialIcons
        name="check-circle"
        size={18}
        color={met ? Colors.primary : Colors.outline}
      />
      <Text style={styles.checkLabel}>{label}</Text>
    </View>
  );
}

export function SignUpStep2Screen({ onCreateAccount, onBack }: SignUpStep2Props) {
  const insets = useSafeAreaInsets();
  const colors = useOnboardingColors();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const hasLength = password.length >= 8;
  const hasMix = /[a-zA-Z]/.test(password) && /[0-9]/.test(password);
  const hasSpecial = /[!@#$%^&*]/.test(password);

  const validate = (): boolean => {
    if (!email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(email.trim())) {
      setError('Enter a valid email address');
      return false;
    }
    if (!phone.trim()) {
      setError('Phone number is required');
      return false;
    }
    if (!hasLength || !hasMix || !hasSpecial) {
      setError('Password does not meet all requirements');
      return false;
    }
    return true;
  };

  const handleCreate = async () => {
    setError('');
    if (!validate()) return;
    setLoading(true);
    try {
      await onCreateAccount(email.trim(), phone.trim(), password);
    } catch (e: any) {
      setError(e.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <Animated.View
        entering={FadeIn.duration(400)}
        style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}
      >
        <View style={styles.headerLeft}>
          <Pressable onPress={onBack} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.primary }]}>VeganFinds</Text>
        </View>
        <View style={styles.headerAvatar}>
          <MaterialIcons name="person-outline" size={20} color={colors.onSurfaceVariant} />
        </View>
      </Animated.View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + Spacing.xl }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Step Indicator */}
        <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.stepSection}>
          <View style={styles.stepRow}>
            <Text style={[styles.stepLabel, { color: colors.primary }]}>Step 2 of 2</Text>
            <Text style={[styles.stepHint, { color: colors.outline }]}>Finalizing Account</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={styles.progressFillFull} />
          </View>
        </Animated.View>

        {/* Title */}
        <Animated.View entering={FadeInDown.delay(150).duration(500)}>
          <Text style={[styles.pageTitle, { color: colors.onSurface }]}>Your Account</Text>
        </Animated.View>

        {/* Form Card */}
        <Animated.View entering={FadeInDown.delay(200).duration(600)} style={[styles.formCard, { backgroundColor: colors.surfaceContainerLowest, borderColor: colors.outlineVariant + '1A' }]}>
          {/* Email */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.fieldLabel, { color: colors.onSurfaceVariant }]}>Email</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.surfaceContainerHigh }]}>
              <MaterialIcons name="mail-outline" size={18} color={colors.outline} />
              <TextInput
                style={[styles.input, { color: colors.onSurface }]}
                placeholder="e.g. name@example.com or phone"
                placeholderTextColor={Colors.outline + '80'}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* Phone */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.fieldLabel, { color: colors.onSurfaceVariant }]}>Phone</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.surfaceContainerHigh }]}>
              <MaterialIcons name="phone" size={18} color={colors.outline} />
              <TextInput
                style={[styles.input, { color: colors.onSurface }]}
                placeholder="+91 98765 43210"
                placeholderTextColor={Colors.outline + '80'}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          {/* Password */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.fieldLabel, { color: colors.onSurfaceVariant }]}>Password Setup</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.surfaceContainerHigh }]}>
              <MaterialIcons name="lock-outline" size={18} color={colors.outline} />
              <TextInput
                style={[styles.input, { paddingRight: 44 }]}
                placeholder="Create a strong password"
                placeholderTextColor={Colors.outline + '80'}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                style={styles.visibilityButton}
              >
                <MaterialIcons
                  name={showPassword ? 'visibility-off' : 'visibility'}
                  size={20}
                  color={colors.outline}
                />
              </Pressable>
            </View>

            {/* Password Strength */}
            <View style={styles.strengthBox}>
              <Text style={styles.strengthTitle}>Security Checklist:</Text>
              <PasswordCheck met={hasLength} label="At least 8 characters" />
              <PasswordCheck met={hasMix} label="Mix of letters & numbers" />
              <PasswordCheck met={hasSpecial} label="One special character (!@#$)" />
            </View>
          </View>

          {/* Error Message */}
          {error ? (
            <Text style={{ color: '#ba1a1a', textAlign: 'center', fontSize: 13, marginBottom: 8 }}>{error}</Text>
          ) : null}

          {/* Create Account Button */}
          <Pressable
            onPress={handleCreate}
            disabled={loading}
            style={({ pressed }) => [
              styles.primaryButton,
              { opacity: loading ? 0.7 : 1 },
              pressed && styles.primaryButtonPressed,
            ]}
          >
            <Text style={styles.primaryButtonText}>{loading ? 'Creating...' : 'Create Account'}</Text>
            {!loading && <MaterialIcons name="arrow-forward" size={20} color={colors.onPrimaryContainer} />}
          </Pressable>

          {/* Legal */}
          <Text style={styles.legalText}>
            By creating an account, you agree to our{' '}
            <Text style={styles.legalLink}>Terms of Service</Text> and{' '}
            <Text style={styles.legalLink}>Privacy Policy</Text>.
          </Text>
        </Animated.View>

        {/* Visual Anchor */}
        <Animated.View entering={FadeIn.delay(400).duration(800)} style={styles.visualAnchor}>
          <Image
            source={{
              uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBU3xvmDtPuA4Xli66TqSS7dJ4DJmY784TijG3WnYlWSGWvc9lQHgyUsSGDwILbpqXvAGvXi-o0rQ-DGdwqIKNPFe2EO-CaLz5hsuvy-sNKQxUvbxtlQejb_8D4VkBidBX1Lx00v7VEZ2_C9kqTpRII6LyqsrOLfdP64qz9WbppORYxKanz_7ord1hX3OAXgpbl5YEjsNL8a3jaglFsJEv3dYinDAj9YTI3Ua2Pr6knJ5KUvB9DPdpGHy7zkt0dzGDcK13IsZpuPfQ',
            }}
            style={styles.visualAnchorImage}
            contentFit="cover"
          />
          <View style={styles.visualAnchorOverlay}>
            <Text style={styles.visualAnchorText}>
              Join a community of 50k+ plant-based explorers.
            </Text>
          </View>
        </Animated.View>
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
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  scrollContent: {
    paddingHorizontal: Spacing.containerMargin,
    paddingTop: Spacing.xl,
  },

  // Step
  stepSection: {
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  stepRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  stepLabel: {
    ...Fonts.labelMd,
    color: Colors.primary,
  },
  stepHint: {
    ...Fonts.labelMd,
    color: Colors.outline,
  },
  progressBar: {
    height: 8,
    width: '100%',
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFillFull: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.primaryContainer,
    borderRadius: 4,
  },

  // Title
  pageTitle: {
    ...Fonts.headlineLgMobile,
    color: Colors.onSurface,
    textAlign: 'center',
    marginBottom: Spacing.xl,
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
    paddingHorizontal: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    ...Fonts.bodyMd,
    color: Colors.onSurface,
    height: '100%',
  },
  visibilityButton: {
    position: 'absolute',
    right: 16,
    padding: 4,
  },

  // Strength
  strengthBox: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outlineVariant + '33',
    gap: Spacing.xs,
  },
  strengthTitle: {
    ...Fonts.labelSm,
    color: Colors.outline,
    marginBottom: Spacing.xs,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
  },
  checkLabel: {
    ...Fonts.labelSm,
    color: Colors.onSurfaceVariant,
  },

  // Primary Button
  primaryButton: {
    width: '100%',
    height: 56,
    backgroundColor: Colors.primaryContainer,
    borderRadius: 9999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.base,
    marginTop: Spacing.md,
    ...Platform.select({
      ios: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
      android: { elevation: 6 },
      default: {},
    }),
  },
  primaryButtonPressed: {
    transform: [{ scale: 0.95 }],
    opacity: 0.9,
  },
  primaryButtonText: {
    ...Fonts.headlineMd,
    color: Colors.onPrimaryContainer,
    fontSize: 16,
  },

  // Legal
  legalText: {
    ...Fonts.labelSm,
    color: Colors.outline,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
  legalLink: {
    color: Colors.primaryContainer,
    textDecorationLine: 'underline',
  },

  // Visual Anchor
  visualAnchor: {
    marginTop: Spacing.xl,
    width: '100%',
    height: 192,
    borderRadius: 24,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 24,
      },
      android: { elevation: 12 },
      default: {},
    }),
  },
  visualAnchorImage: {
    width: '100%',
    height: '100%',
  },
  visualAnchorOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    backgroundColor: 'rgba(21, 66, 18, 0.6)',
  },
  visualAnchorText: {
    ...Fonts.headlineMd,
    color: '#ffffff',
    textAlign: 'center',
    fontSize: 18,
    lineHeight: 24,
  },
});
