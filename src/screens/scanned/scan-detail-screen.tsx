import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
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
import { ScanHistoryItem, scansApi } from '@/lib/api';

interface ScanDetailScreenProps {
  id: string;
}

export function ScanDetailScreen({ id }: ScanDetailScreenProps) {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const router = useRouter();
  const [scan, setScan] = useState<ScanHistoryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'vegan'>('vegan');

  const getTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins} min ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
    return `${Math.floor(days / 7)} week${Math.floor(days / 7) > 1 ? 's' : ''} ago`;
  };

  useEffect(() => {
    (async () => {
      try {
        const data = await scansApi.getById(Number(id));
        setScan(data);
      } catch {
        // Failed
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!scan) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <MaterialIcons name="error-outline" size={48} color={colors.outline} />
        <Text style={[styles.errorText, { color: colors.onSurfaceVariant }]}>Failed to load scan details</Text>
        <Pressable onPress={() => router.back()} style={[styles.backBtn, { backgroundColor: colors.surfaceContainerHigh }]}>
          <Text style={[styles.backBtnText, { color: colors.primary }]}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const dishes = scan.parsedJson?.dishes ?? [];
  const veganDishes = dishes.filter(d => d.is_vegan);
  const nonVeganDishes = dishes.filter(d => !d.is_vegan);
  const displayDishes = filter === 'vegan' ? veganDishes : dishes;

  // Group by category
  const groupedDishes = displayDishes.reduce((acc, dish) => {
    const cat = dish.menu_category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(dish);
    return acc;
  }, {} as Record<string, typeof dishes>);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
          <Pressable onPress={() => router.back()} style={styles.headerBack}>
            <MaterialIcons name="arrow-back" size={24} color={colors.onSurface} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.onSurface }]} numberOfLines={1}>
            {(scan.restaurant?.name || scan.parsedJson?.restaurant_name || 'Scan Results').replace(/\b\w/g, (c: string) => c.toUpperCase())}
          </Text>
          <View style={{ width: 40 }} />
        </View>

        {/* AI badge + scan time + disclaimer */}
        <View style={styles.topInfo}>
          <View style={[styles.aiBadge, { backgroundColor: colors.surfaceContainerHigh }]}>
            <MaterialIcons name="auto-awesome" size={14} color={colors.primary} />
            <Text style={[styles.aiBadgeText, { color: colors.onSurfaceVariant }]}>AI Generated</Text>
          </View>
          <Text style={[styles.scanTime, { color: colors.outline }]}>
            Scanned {getTimeAgo(scan.createdAt)}
          </Text>
        </View>
        <View style={styles.disclaimerTop}>
          <Text style={[styles.disclaimerText, { color: colors.outline }]}>
            Results may not be 100% accurate. Please verify with the restaurant.
          </Text>
        </View>

        {/* Stats Card */}
        <Animated.View entering={FadeInDown.duration(400)} style={[styles.statsCard, { backgroundColor: colors.surfaceContainerLowest }, Shadows.md]}>
          <View style={styles.statsRow}>
            <View style={styles.statBlock}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{veganDishes.length}</Text>
              <Text style={[styles.statLabel, { color: colors.onSurfaceVariant }]}>Vegan</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.outlineVariant }]} />
            <View style={styles.statBlock}>
              <Text style={[styles.statValue, { color: colors.onSurface }]}>{dishes.length}</Text>
              <Text style={[styles.statLabel, { color: colors.onSurfaceVariant }]}>Total</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: colors.outlineVariant }]} />
            <View style={styles.statBlock}>
              <Text style={[styles.statValue, { color: colors.primary }]}>
                {dishes.length > 0 ? Math.round((veganDishes.length / dishes.length) * 100) : 0}%
              </Text>
              <Text style={[styles.statLabel, { color: colors.onSurfaceVariant }]}>Vegan</Text>
            </View>
          </View>
        </Animated.View>

        {/* Filter chips */}
        <View style={styles.filterRow}>
          <Pressable
            onPress={() => setFilter('all')}
            style={[styles.filterChip, { backgroundColor: filter === 'all' ? colors.primaryContainer : colors.surfaceContainerHigh }]}
          >
            <Text style={[styles.filterChipText, { color: filter === 'all' ? colors.onPrimaryContainer : colors.onSurface }]}>
              All ({dishes.length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setFilter('vegan')}
            style={[styles.filterChip, { backgroundColor: filter === 'vegan' ? colors.primaryContainer : colors.surfaceContainerHigh }]}
          >
            <MaterialIcons name="eco" size={14} color={filter === 'vegan' ? colors.onPrimaryContainer : colors.onSurface} />
            <Text style={[styles.filterChipText, { color: filter === 'vegan' ? colors.onPrimaryContainer : colors.onSurface }]}>
              Vegan ({veganDishes.length})
            </Text>
          </Pressable>
        </View>

        {/* Dishes by category */}
        {Object.entries(groupedDishes).map(([category, items]) => (
          <Animated.View key={category} entering={FadeInDown.delay(100).duration(300)} style={styles.categorySection}>
            <View style={styles.categoryHeader}>
              <Text style={[styles.categoryTitle, { color: colors.onSurface }]}>{category}</Text>
              <Text style={[styles.categoryCount, { color: colors.outline }]}>{items.length} items</Text>
            </View>

            {items.map((dish, index) => (
              <View
                key={index}
                style={[styles.dishCard, { backgroundColor: colors.surfaceContainerLowest }, Shadows.sm]}
              >
                <View style={styles.dishHeader}>
                  <View style={styles.dishTitleRow}>
                    <Text style={[styles.dishName, { color: colors.onSurface }]}>{dish.name}</Text>
                    {dish.is_vegan && (
                      <View style={styles.veganBadge}>
                        <MaterialIcons name="eco" size={12} color="#7CB342" />
                        <Text style={styles.veganBadgeText}>Vegan</Text>
                      </View>
                    )}
                  </View>
                  {dish.price > 0 && (
                    <Text style={[styles.dishPrice, { color: colors.primary }]}>₹{dish.price}</Text>
                  )}
                </View>
                {dish.description && (
                  <Text style={[styles.dishDescription, { color: colors.onSurfaceVariant }]}>{dish.description}</Text>
                )}
                <View style={styles.dishMeta}>
                  <Text style={[styles.dishType, { color: colors.outline }]}>
                    {dish.food_type?.replace('_', ' ')}
                  </Text>
                  {dish.cuisine_type && (
                    <Text style={[styles.dishCuisine, { color: colors.outline }]}>• {dish.cuisine_type}</Text>
                  )}
                </View>
              </View>
            ))}
          </Animated.View>
        ))}

        {displayDishes.length === 0 && (
          <View style={styles.emptyState}>
            <MaterialIcons name="eco" size={40} color={colors.outline} />
            <Text style={[styles.emptyText, { color: colors.onSurfaceVariant }]}>
              No {filter === 'vegan' ? 'vegan ' : ''}dishes found
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Layout.containerMargin,
    paddingBottom: Spacing.lg,
  },
  headerBack: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...Typography.headlineSm },
  topInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Layout.containerMargin,
    marginBottom: Spacing.lg,
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.full,
  },
  aiBadgeText: { ...Typography.labelSm },
  scanTime: { ...Typography.labelSm },
  disclaimerTop: {
    paddingHorizontal: Layout.containerMargin,
    marginBottom: Spacing.lg,
  },
  disclaimerText: { ...Typography.labelSm, lineHeight: 18 },
  statsCard: {
    marginHorizontal: Layout.containerMargin,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  statBlock: { flex: 1, alignItems: 'center', gap: Spacing.xxs },
  statValue: { ...Typography.headlineMd },
  statLabel: { ...Typography.labelSm },
  statDivider: { width: 1, height: 32 },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Layout.containerMargin,
    marginBottom: Spacing.lg,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
  },
  filterChipText: { ...Typography.labelMd },
  categorySection: { paddingHorizontal: Layout.containerMargin, marginBottom: Spacing['2xl'] },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  categoryTitle: { ...Typography.labelLg },
  categoryCount: { ...Typography.labelSm },
  dishCard: { borderRadius: Radius.lg, padding: Spacing.lg, marginBottom: Spacing.md },
  dishHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: Spacing.xs },
  dishTitleRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' },
  dishName: { ...Typography.labelLg },
  dishPrice: { ...Typography.labelLg, marginLeft: Spacing.sm },
  dishDescription: { ...Typography.bodySm, marginBottom: Spacing.sm },
  dishMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  dishType: { ...Typography.labelSm, textTransform: 'capitalize' },
  dishCuisine: { ...Typography.labelSm },
  veganBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(124,179,66,0.1)', paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: Radius.xs },
  veganBadgeText: { fontSize: 10, fontWeight: '700', color: '#7CB342' },
  emptyState: { alignItems: 'center', paddingVertical: Spacing['4xl'], gap: Spacing.md },
  emptyText: { ...Typography.bodyMd },
  errorText: { ...Typography.bodyMd, marginTop: Spacing.md },
  backBtn: { paddingHorizontal: Spacing['2xl'], paddingVertical: Spacing.md, borderRadius: Radius.full, marginTop: Spacing.lg },
  backBtnText: { ...Typography.labelMd, fontWeight: '600' },
});
