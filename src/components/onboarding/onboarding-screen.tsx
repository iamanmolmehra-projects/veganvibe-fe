import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useCallback, useRef, useState } from 'react';
import {
    Dimensions,
    FlatList,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
    ViewToken
} from 'react-native';
import Animated, {
    FadeIn,
    FadeInDown,
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
    OnboardingColors as Colors,
    OnboardingFonts as Fonts,
    OnboardingSpacing as Spacing,
    useOnboardingColors
} from '@/constants/onboarding-theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// --- Onboarding Data ---

interface OnboardingSlide {
  id: string;
  image: string;
  headline: string;
  highlightWord?: string;
  body: string;
  subBody?: string;
}

const slides: OnboardingSlide[] = [
  {
    id: '1',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB9giAqLQz6DGOTvPJAcPJ73ad4FPTRHhJkRsoYMAL0cqS8ubsuVZWe3NnJFVLkqD5_T4qBdXu9oIGF_HyXfjrNwQfb4giutupQEpfNqSEqmFgXHEQ1TOmjPZ6C6zM50sBs8lSigOkwP66w_M-VIc3B9UJ-jT5OzwILWzBhLuzDwdp07Y8H5KqQGWtugmhGXCGhBi5RR6VIbc3F01evD0X1s9C49X6aTDakz10Lebv5GAu_Kk9j8LoO-Zo1nIH2P4XWhoS9z5-qwaw',
    headline: 'Eat Vegan Anywhere',
    highlightWord: 'Anywhere',
    body: 'Discover hidden vegan options',
    subBody:
      'Discover thousands of accidentally vegan dishes even in restaurants without a vegan label',
  },
  {
    id: '2',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBrrged8ITTbNLvqHHuYrDuKeWIYHcHDrEaZGO-UffS6NO7jPFKDgSnNmSQMst_6FqVbrADjjFo7ClWV4Wn73I4u5L01ksPLhA-3gXRtPbr47e6RCZQYjVEDtMKIi27NrHF_K8g6zNFkEkhT0U4OWpIhmRgxqieY92KXf6M6nCPaed-Cgthh7_NWwdja46mKJsP8zQ-4K4XmOWPcZSAtmuTiSoqcKkXXxkwZX58qrOnSc88v9OtPPa7bgdYIqRZcusCNauGAQ804yo',
    headline: 'Quickly make decisions when you are with your friends.',
    body: 'No awkwardness anymore. Saves you time in choosing vegan dishes',
  },
  {
    id: '3',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuA8bb1kPWHeo4F7aRka_Ner0FmMDQJ26nQKbA99y8erXFV5MbL8nG_Gq7M1zTBPES8wrzpOgQCjSNd7RQzvXoX5XghiBkpALpoJ1LuXZbkDaMO_KRDBTN0Nny-Yx3ff46XCS0nWF7wDPBsrtnHwM7vmFe_oVLRNTVvEOS521Nr0t1Es-1kzEBSc_FR26nZEKfLv37smxiGuukRXuZHD_9nIj8O8v1co7SCojAKDXKjQDJ4iA4tnmdPCQtqT-m2kLsXV5SJf-PmKaKs',
    headline: 'AI-Powered Discovery',
    body: 'Outside our database, our AI identifies vegan options for you. New dishes you find are verified by our team, so they\'re ready for your next visit.',
  },
];

// --- Sub-components ---

function PaginationDots({ activeIndex, total }: { activeIndex: number; total: number }) {
  return (
    <View style={styles.dotsContainer}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            i === activeIndex ? styles.dotActive : styles.dotInactive,
          ]}
        />
      ))}
    </View>
  );
}

function LogoBadge() {
  const colors = useOnboardingColors();
  return (
    <Animated.View entering={FadeIn.delay(200).duration(600)} style={[styles.logoBadge, { backgroundColor: colors.surfaceContainerLowest + 'DD' }]}>
      <MaterialIcons name="eco" size={20} color={colors.primary} />
      <Text style={[styles.logoText, { color: colors.primary }]}>VeganFinds</Text>
    </Animated.View>
  );
}

// --- Slide Components ---

function SlideOne({ slide }: { slide: OnboardingSlide }) {
  const colors = useOnboardingColors();
  const floatY = useSharedValue(0);

  // Start floating animation
  floatY.value = withRepeat(
    withTiming(-10, { duration: 3000 }),
    -1,
    true
  );

  const floatingStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  return (
    <View style={styles.slideContainer}>
      {/* Hero Image */}
      <View style={styles.heroImageContainer}>
        <Image
          source={{ uri: slide.image }}
          style={styles.heroImage}
          contentFit="cover"
          transition={300}
        />
        {/* Gradient mask at bottom */}
        <View style={styles.heroGradient} />

        {/* Logo overlay */}
        <View style={styles.logoOverlay}>
          <LogoBadge />
        </View>

        {/* Floating accent */}
        <Animated.View style={[styles.floatingAccent, floatingStyle]}>
          <View style={styles.floatingAccentInner}>
            <MaterialIcons name="document-scanner" size={32} color={Colors.onPrimaryContainer} />
          </View>
        </Animated.View>
      </View>

      {/* Content */}
      <Animated.View
        entering={FadeInDown.delay(300).duration(600)}
        style={[styles.contentCanvas, { backgroundColor: colors.surface }]}
      >
        <View style={styles.textContent}>
          <Text style={[styles.headlineSlide1, { color: colors.onSurface }]}>
            Eat Vegan{' '}
            <Text style={[styles.headlineHighlight, { color: colors.primary }]}>Anywhere</Text>
          </Text>
          <Text style={[styles.bodyText, { color: colors.onSurfaceVariant }]}>{slide.body}</Text>
          <Text style={[styles.subBodyText, { color: colors.onSurface }]}>{slide.subBody}</Text>
        </View>
      </Animated.View>
    </View>
  );
}

function SlideTwo({ slide }: { slide: OnboardingSlide }) {
  const colors = useOnboardingColors();
  return (
    <View style={styles.slideContainer}>
      {/* Hero Image with organic radius */}
      <View style={styles.slideTwoImageWrapper}>
        <Animated.View entering={FadeIn.delay(100).duration(800)} style={styles.slideTwoImageContainer}>
          <Image
            source={{ uri: slide.image }}
            style={styles.slideTwoImage}
            contentFit="cover"
            transition={300}
          />
          {/* Subtle gradient overlay */}
          <View style={styles.slideTwoGradient} />
        </Animated.View>
      </View>

      {/* Content */}
      <Animated.View
        entering={FadeInDown.delay(300).duration(600)}
        style={styles.slideTwoContent}
      >
        <Text style={[styles.slideTwoHeadline, { color: colors.primary }]}>{slide.headline}</Text>
        <Text style={[styles.slideTwoBody, { color: colors.onSurfaceVariant }]}>{slide.body}</Text>
      </Animated.View>
    </View>
  );
}

function SlideThree({ slide }: { slide: OnboardingSlide }) {
  const colors = useOnboardingColors();
  return (
    <View style={styles.slideContainer}>
      {/* Hero Image with scan effect */}
      <View style={styles.slideThreeImageWrapper}>
        <Animated.View entering={FadeIn.delay(100).duration(800)} style={styles.slideThreeImageContainer}>
          <Image
            source={require('../../../assets/images/veganfinds.png')}
            style={styles.slideThreeImage}
            contentFit="cover"
            transition={300}
          />
          {/* Atmospheric overlay */}
          <View style={styles.slideThreeOverlay} />
        </Animated.View>
      </View>

      {/* Content */}
      <Animated.View
        entering={FadeInDown.delay(300).duration(600)}
        style={styles.slideThreeContent}
      >
        <Text style={[styles.slideThreeHeadline, { color: colors.onSurface }]}>{slide.headline}</Text>
        <Text style={[styles.slideThreeBody, { color: colors.onSurfaceVariant }]}>{slide.body}</Text>
      </Animated.View>
    </View>
  );
}

// --- Main Onboarding Screen ---

interface OnboardingScreenProps {
  onComplete: () => void;
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const insets = useSafeAreaInsets();
  const colors = useOnboardingColors();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index != null) {
        setActiveIndex(viewableItems[0].index);
      }
    },
    []
  );

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const handleNext = () => {
    if (activeIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: activeIndex + 1, animated: true });
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const renderSlide = ({ item, index }: { item: OnboardingSlide; index: number }) => {
    switch (index) {
      case 0:
        return <SlideOne slide={item} />;
      case 1:
        return <SlideTwo slide={item} />;
      case 2:
        return <SlideThree slide={item} />;
      default:
        return <SlideOne slide={item} />;
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {/* Skip button */}
      <Animated.View entering={FadeIn.delay(400).duration(400)} style={[styles.skipContainer, { top: insets.top + 12 }]}>
        <Pressable onPress={handleSkip} style={styles.skipButton}>
          <Text style={[styles.skipText, { color: '#ffffff' }]}>Skip</Text>
        </Pressable>
      </Animated.View>

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        bounces={false}
        style={styles.flatList}
      />

      {/* Bottom Section */}
      <Animated.View
        entering={FadeInUp.delay(500).duration(600)}
        style={[styles.bottomSection, { paddingBottom: insets.bottom + Spacing.lg }]}
      >
        {/* Pagination */}
        <View style={styles.dotsContainer}>
          {Array.from({ length: slides.length }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === activeIndex
                  ? [styles.dotActive, { backgroundColor: colors.primary }]
                  : [styles.dotInactive, { backgroundColor: colors.surfaceVariant }],
              ]}
            />
          ))}
        </View>

        {/* Primary Action */}
        <Pressable
          onPress={handleNext}
          style={({ pressed }) => [
            styles.primaryButton,
            { backgroundColor: colors.primaryContainer },
            pressed && styles.primaryButtonPressed,
          ]}
        >
          <Text style={[styles.primaryButtonText, { color: colors.onPrimaryContainer }]}>
            {activeIndex === slides.length - 1 ? 'Get Started' : 'Continue'}
          </Text>
          {activeIndex === 0 && (
            <MaterialIcons name="arrow-forward" size={20} color={colors.onPrimaryContainer} />
          )}
        </Pressable>

        {/* Secondary Action (only on first slide) */}
        {activeIndex === 0 && (
          <Pressable onPress={handleSkip} style={styles.secondaryButton}>
            <Text style={[styles.secondaryButtonText, { color: colors.onSurfaceVariant }]}>
              Already have an account?{' '}
              <Text style={[styles.secondaryButtonHighlight, { color: colors.primary }]}>Log In</Text>
            </Text>
          </Pressable>
        )}
      </Animated.View>

      {/* Background accents */}
      <View style={styles.bgAccent1} />
      <View style={styles.bgAccent2} />
    </View>
  );
}

// --- Styles ---

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  skipContainer: {
    position: 'absolute',
    right: Spacing.containerMargin,
    zIndex: 50,
  },
  skipButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 9999,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  skipText: {
    ...Fonts.labelMd,
    color: Colors.onSurfaceVariant,
  },
  flatList: {
    flex: 1,
  },
  slideContainer: {
    width: SCREEN_WIDTH,
    flex: 1,
  },

  // --- Slide 1 Styles ---
  heroImageContainer: {
    height: SCREEN_HEIGHT * 0.48,
    width: '100%',
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '30%',
    backgroundColor: 'transparent',
    // Simulated gradient with opacity
    ...(Platform.OS === 'web'
      ? { background: 'linear-gradient(to bottom, transparent, #fbf9f8)' }
      : {}),
  },
  logoOverlay: {
    position: 'absolute',
    top: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 20,
  },
  logoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 9999,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
      },
      android: { elevation: 3 },
      default: {},
    }),
  },
  logoText: {
    ...Fonts.headlineMd,
    color: Colors.primary,
    letterSpacing: -0.5,
  },
  floatingAccent: {
    position: 'absolute',
    bottom: 40,
    right: Spacing.containerMargin,
    zIndex: 10,
  },
  floatingAccentInner: {
    backgroundColor: Colors.primaryContainer,
    padding: 16,
    borderRadius: 16,
    transform: [{ rotate: '3deg' }],
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: { elevation: 8 },
      default: {},
    }),
  },
  contentCanvas: {
    paddingHorizontal: Spacing.containerMargin,
    marginTop: -48,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingTop: 32,
    paddingBottom: Spacing.md,
  },
  textContent: {
    gap: 12,
    alignItems: 'center',
  },
  headlineSlide1: {
    ...Fonts.headlineLgMobile,
    color: Colors.onSurface,
    textAlign: 'center',
  },
  headlineHighlight: {
    color: Colors.primary,
    textDecorationLine: 'underline',
    textDecorationColor: Colors.primaryFixedDim,
  },
  bodyText: {
    ...Fonts.bodyMd,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
    maxWidth: 280,
  },
  subBodyText: {
    ...Fonts.bodyMd,
    color: Colors.onSurface,
    textAlign: 'center',
    paddingHorizontal: Spacing.md,
  },

  // --- Slide 2 Styles ---
  slideTwoImageWrapper: {
    flex: 0,
    paddingHorizontal: Spacing.containerMargin,
    paddingTop: Spacing.xl,
  },
  slideTwoImageContainer: {
    width: '100%',
    aspectRatio: 4 / 4.5,
    borderRadius: 40,
    overflow: 'hidden',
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
  slideTwoImage: {
    width: '100%',
    height: '100%',
  },
  slideTwoGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '30%',
    backgroundColor: 'rgba(21, 66, 18, 0.2)',
  },
  slideTwoContent: {
    paddingHorizontal: Spacing.containerMargin + 16,
    paddingTop: Spacing.sm,
    alignItems: 'center',
    gap: Spacing.base,
  },
  slideTwoHeadline: {
    ...Fonts.headlineLgMobile,
    color: Colors.primary,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  slideTwoBody: {
    ...Fonts.bodyMd,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
    maxWidth: 280,
  },

  // --- Slide 3 Styles ---
  slideThreeImageWrapper: {
    flex: 0,
    paddingHorizontal: Spacing.containerMargin,
    paddingTop: Spacing.xl,
  },
  slideThreeImageContainer: {
    width: '100%',
    aspectRatio: 4 / 4.5,
    borderRadius: 32,
    overflow: 'hidden',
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
  slideThreeImage: {
    width: '100%',
    height: '100%',
  },
  slideThreeOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '30%',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  slideThreeContent: {
    paddingHorizontal: Spacing.containerMargin + 8,
    paddingTop: Spacing.sm,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  slideThreeHeadline: {
    ...Fonts.headlineLgMobile,
    color: Colors.onSurface,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  slideThreeBody: {
    ...Fonts.bodyMd,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 8,
  },

  // --- Bottom Section ---
  bottomSection: {
    paddingHorizontal: Spacing.containerMargin,
    paddingTop: Spacing.md,
    gap: Spacing.md,
    alignItems: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 24,
    backgroundColor: Colors.primary,
  },
  dotInactive: {
    width: 6,
    backgroundColor: Colors.surfaceVariant,
  },
  primaryButton: {
    width: '100%',
    paddingVertical: 16,
    backgroundColor: Colors.primaryContainer,
    borderRadius: 9999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...Platform.select({
      ios: {
        shadowColor: 'rgba(21, 66, 18, 0.2)',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 1,
        shadowRadius: 16,
      },
      android: { elevation: 6 },
      default: {},
    }),
  },
  primaryButtonPressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.9,
  },
  primaryButtonText: {
    ...Fonts.bodyLg,
    color: Colors.onPrimary,
  },
  secondaryButton: {
    paddingVertical: 12,
  },
  secondaryButtonText: {
    ...Fonts.labelMd,
    color: Colors.onSurfaceVariant,
  },
  secondaryButtonHighlight: {
    color: Colors.primary,
    fontWeight: '700',
  },

  // --- Background Accents ---
  bgAccent1: {
    position: 'absolute',
    bottom: -80,
    left: -80,
    width: 256,
    height: 256,
    backgroundColor: Colors.primaryFixed,
    opacity: 0.1,
    borderRadius: 128,
    zIndex: -1,
  },
  bgAccent2: {
    position: 'absolute',
    top: -48,
    right: -48,
    width: 192,
    height: 192,
    backgroundColor: Colors.tertiaryFixedDim,
    opacity: 0.1,
    borderRadius: 96,
    zIndex: -1,
  },
});
