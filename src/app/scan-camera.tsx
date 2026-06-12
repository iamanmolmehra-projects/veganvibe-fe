import { MaterialIcons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
    Alert,
    Dimensions,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    useColorScheme,
    View,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';
import { Shadows } from '@/constants/shadows';
import { Radius, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';
import { useAuth } from '@/hooks';
import { scansApi } from '@/lib/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const THUMB_SIZE = (SCREEN_WIDTH - 60) / 4;

export default function ScanCameraScreen() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const router = useRouter();
  const { user } = useAuth();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [capturedImages, setCapturedImages] = useState<string[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);

  // Scanning line animation
  const scanLineY = useSharedValue(0);
  useEffect(() => {
    scanLineY.value = withRepeat(withTiming(1, { duration: 2000 }), -1, true);
  }, [scanLineY]);
  const scanLineStyle = useAnimatedStyle(() => ({
    top: `${scanLineY.value * 100}%`,
  }));

  const MAX_IMAGES = 10;

  const handleCapture = useCallback(async () => {
    if (!cameraRef.current || isCapturing) return;
    if (capturedImages.length >= MAX_IMAGES) {
      Alert.alert('Limit Reached', `You can capture up to ${MAX_IMAGES} pages at once.`);
      return;
    }
    setIsCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
      if (photo?.uri) {
        setCapturedImages((prev) => [...prev, photo.uri]);
      }
    } catch {
      Alert.alert('Error', 'Failed to capture image');
    } finally {
      setIsCapturing(false);
    }
  }, [isCapturing, capturedImages.length]);

  const handleRemoveImage = useCallback((index: number) => {
    setCapturedImages((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const [isProcessing, setIsProcessing] = useState(false);

  // Processing animations
  const pulseScale = useSharedValue(1);
  const ringScale = useSharedValue(0.8);
  const ringOpacity = useSharedValue(0.6);
  const progressWidth = useSharedValue(0);

  const iconPulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  const progressBarStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  const handleScanMenu = useCallback(async () => {
    if (capturedImages.length === 0) {
      Alert.alert('No Images', 'Please capture at least one menu page');
      return;
    }

    Alert.alert(
      'Submit Menu',
      `Submit ${capturedImages.length} page${capturedImages.length > 1 ? 's' : ''} for scanning?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Submit', onPress: () => processMenu() },
      ],
    );
  }, [capturedImages]);

  const processMenu = useCallback(async () => {
    setIsProcessing(true);

    // Continuous pulse animation
    pulseScale.value = withRepeat(withTiming(1.15, { duration: 1000 }), -1, true);
    // Ring expanding animation
    ringScale.value = withRepeat(withTiming(1.8, { duration: 1500 }), -1, false);
    ringOpacity.value = withRepeat(withTiming(0, { duration: 1500 }), -1, false);
    // Indeterminate progress - goes to 90% slowly
    progressWidth.value = withTiming(90, { duration: 15000 });

    try {
      // Get current location - required
      let latitude: number;
      let longitude: number;
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setIsProcessing(false);
          Alert.alert('Location Required', 'Please enable location access to scan menus. We need your location to identify the restaurant.');
          return;
        }
        const loc = await Location.getCurrentPositionAsync({});
        latitude = loc.coords.latitude;
        longitude = loc.coords.longitude;
      } catch {
        setIsProcessing(false);
        Alert.alert('Location Error', 'Unable to get your location. Please ensure location services are enabled and try again.');
        return;
      }

      // Upload to API
      const result = await scansApi.uploadScan({
        images: capturedImages,
        latitude,
        longitude,
      });

      // Complete progress
      progressWidth.value = withTiming(100, { duration: 300 });

      // Navigate to scan detail with result
      setTimeout(() => {
        setIsProcessing(false);
        router.replace(`/scan/${result.scan_id}` as any);
      }, 500);
    } catch (error: any) {
      setIsProcessing(false);
      Alert.alert('Scan Failed', error.message || 'Failed to process menu. Please try again.');
    }
  }, [capturedImages, router, user, pulseScale, ringScale, ringOpacity, progressWidth]);

  if (isProcessing) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <View style={styles.processingContainer}>
          {/* Animated rings + icon */}
          <View style={styles.processingIconWrapper}>
            <Animated.View style={[styles.processingRing, { borderColor: colors.primary }, ringStyle]} />
            <Animated.View style={[styles.processingIcon, { backgroundColor: colors.primaryContainer }, iconPulseStyle]}>
              <MaterialIcons name="eco" size={44} color={colors.onPrimaryContainer} />
            </Animated.View>
          </View>

          <Text style={[styles.processingTitle, { color: colors.onSurface }]}>
            Analyzing Menu
          </Text>
          <Text style={[styles.processingSubtitle, { color: colors.onSurfaceVariant }]}>
            Finding vegan options in {capturedImages.length} page{capturedImages.length > 1 ? 's' : ''}...
          </Text>

          {/* Progress bar */}
          <View style={[styles.progressBarBg, { backgroundColor: colors.surfaceContainerHigh }]}>
            <Animated.View style={[styles.progressBarFill, { backgroundColor: colors.primary }, progressBarStyle]} />
          </View>

          <Text style={[styles.processingHint, { color: colors.outline }]}>
            This may take a moment
          </Text>

          <Pressable
            onPress={() => {
              // Let processing continue in background, go home
              router.replace('/(tabs)' as any);
            }}
            style={[styles.goHomeButton, { borderColor: colors.outlineVariant }]}
          >
            <MaterialIcons name="home" size={18} color={colors.primary} />
            <Text style={[styles.goHomeText, { color: colors.primary }]}>
              Go to Home
            </Text>
          </Pressable>
          <Text style={[styles.goHomeHint, { color: colors.outline }]}>
            Results will appear in Scan History
          </Text>
        </View>
      </View>
    );
  }

  if (!permission?.granted) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <View style={styles.permissionContent}>
          <MaterialIcons name="camera-alt" size={56} color={colors.outline} />
          <Text style={[styles.permissionTitle, { color: colors.onSurface }]}>Camera Access Needed</Text>
          <Text style={[styles.permissionSubtitle, { color: colors.onSurfaceVariant }]}>
            Allow camera access to scan restaurant menus
          </Text>
          <Pressable
            onPress={requestPermission}
            style={[styles.permissionButton, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.permissionButtonText, { color: colors.onPrimary }]}>Allow Camera</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: '#000' }]}>
      {/* Camera */}
      <View style={styles.cameraContainer}>
        <CameraView ref={cameraRef} style={styles.camera} facing="back">
          {/* Top bar */}
          <View style={[styles.topBar, { paddingTop: insets.top + Spacing.sm }]}>
            <Pressable onPress={() => router.back()} style={styles.closeButton}>
              <MaterialIcons name="close" size={24} color="#fff" />
            </Pressable>
            <Text style={styles.topBarTitle}>Scan Menu</Text>
            <View style={styles.imageCount}>
              <Text style={styles.imageCountText}>{capturedImages.length}</Text>
            </View>
          </View>

          {/* Overlay frame - sits between header and hint */}
          <View style={styles.cameraOverlay}>
            <View style={[styles.frameCorner, styles.frameTL, { borderColor: colors.primary }]} />
            <View style={[styles.frameCorner, styles.frameTR, { borderColor: colors.primary }]} />
            <View style={[styles.frameCorner, styles.frameBL, { borderColor: colors.primary }]} />
            <View style={[styles.frameCorner, styles.frameBR, { borderColor: colors.primary }]} />
            {/* Scanning line */}
            <Animated.View style={[styles.scanLine, { backgroundColor: colors.primary }, scanLineStyle]} />
          </View>

          {/* Hint */}
          <View style={styles.hintContainer}>
            <Text style={styles.hintText}>Point camera at a menu page</Text>
          </View>
        </CameraView>
      </View>

      {/* Bottom section */}
      <View style={[styles.bottomSection, { backgroundColor: colors.background, paddingBottom: insets.bottom + Spacing.md }]}>
        {/* Captured images row */}
        {capturedImages.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.thumbRow}
            contentContainerStyle={styles.thumbRowContent}
          >
            {capturedImages.map((uri, index) => (
              <View key={index} style={styles.thumbContainer}>
                <Image source={{ uri }} style={styles.thumb} contentFit="cover" />
                <Pressable
                  onPress={() => handleRemoveImage(index)}
                  style={[styles.thumbRemove, { backgroundColor: colors.error }]}
                >
                  <MaterialIcons name="close" size={14} color="#fff" />
                </Pressable>
                <View style={styles.thumbNumber}>
                  <Text style={styles.thumbNumberText}>{index + 1}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        )}

        {/* Actions */}
        <View style={styles.actionsRow}>
          <View style={styles.actionSide} />

          <Pressable
            onPress={handleCapture}
            disabled={isCapturing}
            style={({ pressed }) => [
              styles.captureButton,
              { borderColor: colors.primary, opacity: pressed || isCapturing ? 0.7 : 1 },
            ]}
          >
            <View style={[styles.captureButtonInner, { backgroundColor: colors.primary }]} />
          </Pressable>

          <View style={styles.actionSide}>
            {capturedImages.length > 0 && (
              <Pressable
                onPress={handleScanMenu}
                style={({ pressed }) => [
                  styles.tickButton,
                  { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 },
                ]}
              >
                <MaterialIcons name="check" size={28} color={colors.onPrimary} />
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  cameraContainer: { flex: 1 },
  camera: { flex: 1, justifyContent: 'space-between' },
  cameraOverlay: {
    flex: 1,
    marginHorizontal: 40,
    marginVertical: 20,
    position: 'relative',
  },
  frameCorner: { position: 'absolute', width: 32, height: 32, borderWidth: 3 },
  frameTL: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: Radius.sm },
  frameTR: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: Radius.sm },
  frameBL: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: Radius.sm },
  frameBR: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: Radius.sm },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    opacity: 0.8,
    shadowColor: '#154212',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: { ...Typography.labelLg, color: '#fff', fontWeight: '700' },
  imageCount: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageCountText: { ...Typography.labelMd, color: '#fff', fontWeight: '700' },
  hintContainer: {
    alignItems: 'center',
    paddingBottom: Spacing.lg,
  },
  hintText: { ...Typography.labelMd, color: 'rgba(255,255,255,0.8)' },
  bottomSection: {
    borderTopLeftRadius: Radius['2xl'],
    borderTopRightRadius: Radius['2xl'],
    paddingTop: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  thumbRow: { marginBottom: Spacing.lg, overflow: 'visible' },
  thumbRowContent: { gap: Spacing.sm, paddingTop: Spacing.sm, paddingHorizontal: Spacing.sm },
  thumbContainer: { position: 'relative' },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: Radius.md,
  },
  thumbRemove: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  thumbNumber: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbNumberText: { fontSize: 10, color: '#fff', fontWeight: '700' },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing['2xl'],
  },
  actionSide: {
    width: 56,
    alignItems: 'center',
  },
  tickButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButtonInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  scanMenuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing['2xl'],
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    ...Shadows.primary,
  },
  scanMenuText: { ...Typography.labelLg, fontWeight: '700' },
  permissionContent: { alignItems: 'center', gap: Spacing.md, paddingHorizontal: Spacing['3xl'] },
  permissionTitle: { ...Typography.headlineSm, marginTop: Spacing.sm },
  permissionSubtitle: { ...Typography.bodyMd, textAlign: 'center' },
  permissionButton: { paddingHorizontal: Spacing['2xl'], paddingVertical: Spacing.md, borderRadius: Radius.full, marginTop: Spacing.md },
  permissionButtonText: { ...Typography.labelMd },
  processingContainer: { alignItems: 'center', paddingHorizontal: Spacing['3xl'], gap: Spacing.lg },
  processingIconWrapper: { width: 140, height: 140, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
  processingRing: { position: 'absolute', width: 120, height: 120, borderRadius: 60, borderWidth: 3 },
  processingIcon: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  processingTitle: { ...Typography.headlineMd },
  processingSubtitle: { ...Typography.bodyMd, textAlign: 'center' },
  progressBarBg: { width: '100%', height: 6, borderRadius: 3, marginTop: Spacing['2xl'], overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 3 },
  processingHint: { ...Typography.labelSm, marginTop: Spacing.md },
  goHomeButton: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing['2xl'], paddingVertical: Spacing.md, borderRadius: Radius.full, borderWidth: 1.5, marginTop: Spacing['2xl'] },
  goHomeText: { ...Typography.labelMd, fontWeight: '600' },
  goHomeHint: { ...Typography.labelSm, marginTop: Spacing.sm },
});
