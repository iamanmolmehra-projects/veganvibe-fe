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
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
    OnboardingColors as Colors,
    OnboardingFonts as Fonts,
    OnboardingSpacing as Spacing,
    useOnboardingColors,
    useOnboardingScheme
} from '@/constants/onboarding-theme';

interface LoginScreenProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onNavigateToSignUp: () => void;
}

export function LoginScreen({ onLogin, onNavigateToSignUp }: LoginScreenProps) {
  const insets = useSafeAreaInsets();
  const colors = useOnboardingColors();
  const isDark = useOnboardingScheme() === 'dark';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    if (!email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(email.trim())) {
      setError('Enter a valid email address');
      return false;
    }
    if (!password) {
      setError('Password is required');
      return false;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    return true;
  };

  const handleLogin = async () => {
    setError('');
    if (!validate()) return;
    setLoading(true);
    try {
      await onLogin(email.trim(), password);
    } catch (e: any) {
      setError(e.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + Spacing.xl, paddingBottom: insets.bottom + Spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Background Accents */}
        <View style={styles.bgAccent1} />
        <View style={styles.bgAccent2} />
        <View style={styles.bgAccent3} />

        {/* Brand Identity */}
        <Animated.View entering={FadeIn.delay(100).duration(600)} style={styles.brandSection}>
          <View style={[styles.brandIcon, { backgroundColor: colors.primaryContainer }]}>
            <MaterialIcons name="eco" size={32} color={colors.onPrimaryContainer} />
          </View>
          <Text style={[styles.brandName, { color: colors.primary }]}>VeganFinds</Text>
          <Text style={[styles.brandTagline, { color: colors.onSurfaceVariant }]}>Conscious eating, simplified.</Text>
        </Animated.View>

        {/* Form Card */}
        <Animated.View entering={FadeInDown.delay(200).duration(600)} style={[styles.formCard, { backgroundColor: colors.surfaceContainerLowest, borderColor: colors.outlineVariant + '4D' }]}>
          <View style={styles.formHeader}>
            <Text style={[styles.formTitle, { color: colors.onSurface }]}>Welcome Back</Text>
            <Text style={[styles.formSubtitle, { color: colors.onSurfaceVariant }]}>Sign in to your vegan journey</Text>
          </View>

          {/* Email Field */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.fieldLabel, { color: colors.onSurface }]}>Email Address</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.surfaceContainerHigh }]}>
              <MaterialIcons name="mail-outline" size={20} color={colors.onSurfaceVariant} />
              <TextInput
                style={[styles.input, { color: colors.onSurface }]}
                placeholder="name@example.com"
                placeholderTextColor={colors.onSurfaceVariant + '80'}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
              />
            </View>
          </View>

          {/* Password Field */}
          <View style={styles.fieldContainer}>
            <View style={styles.passwordLabelRow}>
              <Text style={[styles.fieldLabel, { color: colors.onSurface }]}>Password</Text>
              <Pressable>
                <Text style={[styles.forgotText, { color: colors.primary }]}>Forgot?</Text>
              </Pressable>
            </View>
            <View style={[styles.inputWrapper, { backgroundColor: colors.surfaceContainerHigh }]}>
              <MaterialIcons name="lock-outline" size={20} color={colors.onSurfaceVariant} />
              <TextInput
                style={[styles.input, styles.passwordInput, { color: colors.onSurface }]}
                placeholder="••••••••"
                placeholderTextColor={colors.onSurfaceVariant + '80'}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                returnKeyType="go"
                onSubmitEditing={handleLogin}
              />
              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                style={styles.visibilityButton}
              >
                <MaterialIcons
                  name={showPassword ? 'visibility-off' : 'visibility'}
                  size={20}
                  color={colors.onSurfaceVariant}
                />
              </Pressable>
            </View>
          </View>

          {/* Error Message */}
          {error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : null}

          {/* Sign In Button */}
          <Pressable
            onPress={handleLogin}
            disabled={loading}
            style={({ pressed }) => [
              styles.primaryButton,
              { backgroundColor: colors.primaryContainer, opacity: loading ? 0.7 : 1 },
              pressed && styles.primaryButtonPressed,
            ]}
          >
            <Text style={[styles.primaryButtonText, { color: colors.onPrimaryContainer }]}>
              {loading ? 'Signing In...' : 'Sign In'}
            </Text>
          </Pressable>

        </Animated.View>

        {/* Footer */}
        <Animated.View entering={FadeInUp.delay(400).duration(600)} style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.onSurfaceVariant }]}>
            New to VeganFinds?{' '}
          </Text>
          <Pressable onPress={onNavigateToSignUp}>
            <Text style={[styles.footerLink, { color: colors.primary }]}>Create Account</Text>
          </Pressable>
        </Animated.View>

        {/* Bottom Decorative Images */}
        <Animated.View entering={FadeIn.delay(600).duration(800)} style={styles.decorativeRow}>
          <View style={[styles.decorativeImage, { transform: [{ rotate: '3deg' }] }]}>
            <Image
              source={{
                uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDT7wW-6DN6MZQrrWDJ2faqy1RPRPHlh1tR7tq1iwJjTykzExv38DSXFq9R8ljn4Ev1lM0EQM1QmgBPyMukhoIZh8wFS5q0B_wdFwuioVpk2CaRAekib2k1-ViMc4U6wDdds3Fl2t8UKhwU39WMDcq_m04Q3W3-JOOA1Rm49VA-YAdVldoB-lAsn1qxoKsE2BcJMVwfdb-q9X7cWsQWHnrixJz1xpgjkTXNtN9rmx8N_srqlVAnZYp1e872Hbq-o50-d9IFU_LJdyY',
              }}
              style={styles.decorativeImg}
              contentFit="cover"
            />
          </View>
          <View style={[styles.decorativeImage, { transform: [{ rotate: '-6deg' }], marginTop: 16 }]}>
            <Image
              source={{
                uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCnSlqjzzMKmIp9cY5z7JiwhhOvEwpVUFYMaI67chjAGPvpbeaqupoqirOTwh3ETckzN8Y5UdawVVkG3EUDeZTsmERYDDful4pRWWpBW45iSB6r7K5dk26VZJp-y7umLv500_yIRL8LeFKZGSfg1v5Ryv0FPT5pT8NNhMxo84d4Sb1Y01GnsbK0HRTg_a_UiA6J_ylyS94yddP_G1fpWMimJbDHHx7ugWrsAXrBVXQaUolyFzVg7UY8snTK2IkPVzfwCSqdcgpqks0',
              }}
              style={styles.decorativeImg}
              contentFit="cover"
            />
          </View>
          <View style={[styles.decorativeImage, { transform: [{ rotate: '12deg' }] }]}>
            <Image
              source={{
                uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAJvanZfybU-67h1k8Djolr8x0CK93uI-dKU-boMqsrv6DOmv0wng_p6WrbK2-2RywWRrwSLMTzsSAxXlCo3KnbiJwNfhCmLwfSTlsyLZjlwJL_8mTUxA0jCKR1FhdAV3L8f5kFH5Ga8lPnRA_X_tMDUWro5Lx9WL5wZwbOEOS9rwglEuAIiuWDfkwiMByR2toQtRaBUB1mITlcvC-VmIxoQSiQPtULEWuYnMAyABuvVUKkj419G9GcC6MH8DczLPB7Tq_t0LxvVEQ',
              }}
              style={styles.decorativeImg}
              contentFit="cover"
            />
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
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.containerMargin,
  },

  // Background accents
  bgAccent1: {
    position: 'absolute',
    top: -80,
    right: -80,
    width: 320,
    height: 320,
    backgroundColor: Colors.primaryFixed,
    opacity: 0.2,
    borderRadius: 160,
  },
  bgAccent2: {
    position: 'absolute',
    bottom: -160,
    left: -160,
    width: 384,
    height: 384,
    backgroundColor: Colors.tertiaryFixedDim,
    opacity: 0.1,
    borderRadius: 192,
  },
  bgAccent3: {
    position: 'absolute',
    top: '25%',
    left: 40,
    width: 16,
    height: 16,
    backgroundColor: Colors.primary,
    opacity: 0.2,
    borderRadius: 8,
  },

  // Brand
  brandSection: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  brandIcon: {
    width: 64,
    height: 64,
    borderRadius: 24,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    ...Platform.select({
      ios: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: { elevation: 6 },
      default: {},
    }),
  },
  brandName: {
    ...Fonts.headlineLgMobile,
    color: Colors.primary,
    letterSpacing: -0.5,
  },
  brandTagline: {
    ...Fonts.bodyMd,
    color: Colors.onSurfaceVariant,
    marginTop: Spacing.xs,
  },

  // Form Card
  formCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#ffffff',
    padding: Spacing.lg,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: Colors.outlineVariant + '4D',
    ...Platform.select({
      ios: {
        shadowColor: 'rgba(45, 90, 39, 0.06)',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 1,
        shadowRadius: 32,
      },
      android: { elevation: 8 },
      default: {},
    }),
  },
  formHeader: {
    marginBottom: Spacing.lg,
  },
  formTitle: {
    ...Fonts.headlineMd,
    color: Colors.onSurface,
    marginBottom: Spacing.xs,
  },
  formSubtitle: {
    ...Fonts.labelMd,
    color: Colors.onSurfaceVariant,
  },

  // Fields
  fieldContainer: {
    marginBottom: Spacing.md,
  },
  fieldLabel: {
    ...Fonts.labelMd,
    color: Colors.onSurface,
    marginLeft: 4,
    marginBottom: Spacing.xs,
  },
  passwordLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
    marginBottom: Spacing.xs,
  },
  forgotText: {
    ...Fonts.labelMd,
    color: Colors.primary,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: 16,
    height: 56,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    ...Fonts.bodyMd,
    color: Colors.onSurface,
    height: '100%',
  },
  passwordInput: {
    paddingRight: 40,
  },
  visibilityButton: {
    position: 'absolute',
    right: 16,
    padding: 4,
  },

  // Error
  errorText: {
    ...Fonts.labelMd,
    color: '#ba1a1a',
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },

  // Primary Button
  primaryButton: {
    width: '100%',
    height: 56,
    backgroundColor: Colors.primaryContainer,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.base,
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
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  primaryButtonText: {
    ...Fonts.labelMd,
    color: Colors.onPrimaryContainer,
    fontWeight: '700',
  },

  // Divider
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.outlineVariant + '66',
  },
  dividerText: {
    ...Fonts.labelSm,
    color: Colors.onSurfaceVariant + '99',
    paddingHorizontal: Spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },

  // Google Button - Full Width
  googleButton: {
    width: '100%',
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.outlineVariant,
    gap: Spacing.sm,
  },
  googleButtonPressed: {
    transform: [{ scale: 0.98 }],
    backgroundColor: Colors.surfaceVariant + '33',
  },
  googleButtonText: {
    ...Fonts.labelMd,
    color: Colors.onSurface,
    fontWeight: '600',
  },

  // Footer
  footer: {
    flexDirection: 'row',
    marginTop: Spacing.lg,
    alignItems: 'center',
  },
  footerText: {
    ...Fonts.bodyMd,
    color: Colors.onSurfaceVariant,
  },
  footerLink: {
    ...Fonts.labelMd,
    color: Colors.primary,
    fontWeight: '700',
  },

  // Decorative images
  decorativeRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: Spacing.xl,
    opacity: 0.3,
  },
  decorativeImage: {
    width: 80,
    height: 80,
    borderRadius: 16,
    overflow: 'hidden',
  },
  decorativeImg: {
    width: '100%',
    height: '100%',
  },
});
