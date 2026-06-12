import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';
import { Shadows } from '@/constants/shadows';
import { Layout, Radius, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';
import { ScanHistoryItem, scansApi } from '@/lib/api';

export default function ScannedScreen() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const router = useRouter();
  const [scans, setScans] = useState<ScanHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchScans = useCallback(async () => {
    try {
      const response = await scansApi.getHistory(1, 20);
      setScans(response.data);
    } catch {
      // Failed to load
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchScans();
  }, [fetchScans]);

  const getTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return `${Math.floor(days / 7)}w ago`;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + Spacing['2xl'], paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Illustration */}
        <Animated.View entering={FadeInDown.duration(400)} style={styles.illustrationSection}>
          <View style={[styles.illustrationContainer, { backgroundColor: colors.primaryContainer }]}>
            <MaterialIcons name="document-scanner" size={64} color={colors.onPrimaryContainer} />
            <View style={styles.illustrationBadge}>
              <MaterialIcons name="eco" size={24} color={colors.primary} />
            </View>
          </View>
          <Text style={[styles.illustrationText, { color: colors.onSurfaceVariant }]}>
            Point your camera at a menu to discover vegan-friendly dishes instantly
          </Text>
        </Animated.View>

        {/* Scan Button */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.scanButtonSection}>
          <Pressable
            onPress={() => router.push('/scan-camera' as any)}
            style={({ pressed }) => [
              styles.scanButton,
              { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 },
            ]}
          >
            <MaterialIcons name="camera-alt" size={24} color={colors.onPrimary} />
            <Text style={[styles.scanButtonText, { color: colors.onPrimary }]}>
              Scan Menu
            </Text>
          </Pressable>
        </Animated.View>

        {/* Recent Scans */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.recentSection}>
          <Text style={[styles.recentTitle, { color: colors.onSurface }]}>Recent Scans</Text>

          {loading ? (
            <View style={styles.loadingScans}>
              {[1, 2, 3].map((i) => (
                <View key={i} style={[styles.scanCardSkeleton, { backgroundColor: colors.surfaceContainerLow }]} />
              ))}
            </View>
          ) : scans.length > 0 ? (
            <View style={styles.scansList}>
              {scans.map((scan, index) => {
                const veganCount = scan.parsedJson?.dishes?.filter(d => d.is_vegan).length ?? 0;
                const totalCount = scan.parsedJson?.dishes?.length ?? 0;
                return (
                  <Animated.View key={scan.id} entering={FadeInDown.delay(index * 80).duration(300)}>
                    <Pressable
                      onPress={() => router.push(`/scan/${scan.id}` as any)}
                      style={({ pressed }) => [
                        styles.scanCard,
                        { backgroundColor: colors.surfaceContainerLowest },
                        Shadows.sm,
                        pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
                      ]}
                    >
                      <View style={[styles.scanCardIcon, { backgroundColor: colors.primaryContainer }]}>
                        <MaterialIcons name="restaurant-menu" size={24} color={colors.onPrimaryContainer} />
                      </View>
                      <View style={styles.scanCardContent}>
                        <Text style={[styles.scanCardTitle, { color: colors.onSurface }]}>
                          {(scan.restaurant?.name || scan.parsedJson?.restaurant_name || `Scan #${scan.id}`).replace(/\b\w/g, (c: string) => c.toUpperCase())}
                        </Text>
                        <Text style={[styles.scanCardDate, { color: colors.onSurfaceVariant }]}>
                          {getTimeAgo(scan.createdAt)}
                        </Text>
                        <View style={styles.scanCardStats}>
                          <View style={[styles.veganBadge, { backgroundColor: 'rgba(124,179,66,0.1)' }]}>
                            <MaterialIcons name="eco" size={12} color="#7CB342" />
                            <Text style={styles.veganBadgeText}>{veganCount} vegan</Text>
                          </View>
                          <Text style={[styles.totalText, { color: colors.outline }]}>
                            of {totalCount} items
                          </Text>
                        </View>
                      </View>
                      <MaterialIcons name="chevron-right" size={24} color={colors.outline} />
                    </Pressable>
                  </Animated.View>
                );
              })}
            </View>
          ) : (
            <View style={[styles.emptyRecent, { backgroundColor: colors.surfaceContainerLow }]}>
              <MaterialIcons name="history" size={32} color={colors.outline} />
              <Text style={[styles.emptyText, { color: colors.onSurfaceVariant }]}>
                No scans yet. Scan your first menu!
              </Text>
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: Layout.containerMargin },
  illustrationSection: { alignItems: 'center', marginBottom: Spacing['2xl'] },
  illustrationContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    position: 'relative',
  },
  illustrationBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.sm,
  },
  illustrationText: { ...Typography.bodyMd, textAlign: 'center', paddingHorizontal: Spacing['2xl'] },
  scanButtonSection: { marginBottom: Spacing['3xl'] },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    height: 56,
    borderRadius: Radius.xl,
    ...Shadows.primary,
  },
  scanButtonText: { ...Typography.labelLg, fontWeight: '700' },
  recentSection: {},
  recentTitle: { ...Typography.headlineSm, marginBottom: Spacing.lg },
  loadingScans: { gap: Spacing.md },
  scanCardSkeleton: { height: 80, borderRadius: Radius.xl },
  scansList: { gap: Spacing.md },
  scanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: Radius.xl,
    gap: Spacing.md,
  },
  scanCardIcon: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanCardContent: { flex: 1, gap: Spacing.xxs },
  scanCardTitle: { ...Typography.labelLg },
  scanCardDate: { ...Typography.labelSm },
  scanCardStats: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.xs },
  veganBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: Radius.xs },
  veganBadgeText: { fontSize: 11, fontWeight: '600', color: '#7CB342' },
  totalText: { ...Typography.labelSm },
  emptyRecent: {
    alignItems: 'center',
    paddingVertical: Spacing['3xl'],
    borderRadius: Radius.xl,
    gap: Spacing.md,
  },
  emptyText: { ...Typography.bodyMd },
});
