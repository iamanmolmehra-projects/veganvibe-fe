import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
    Dimensions,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    useColorScheme,
    View
} from 'react-native';
import Animated, {
    Easing,
    FadeInDown,
    useAnimatedStyle,
    useSharedValue,
    withTiming
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppMapView, AppMapViewRef } from '@/components/map-view';
import { Colors } from '@/constants/colors';
import { Shadows } from '@/constants/shadows';
import { Layout, Radius, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';
import { restaurantsApi } from '@/lib/api';
import { Restaurant } from '@/types/restaurant';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const MAP_HEIGHT_COLLAPSED = SCREEN_HEIGHT * 0.38;
const MAP_HEIGHT_EXPANDED = SCREEN_HEIGHT * 0.7;

// Available filter chips
const CUISINE_FILTERS = ['Vegan', 'Indian', 'Italian', 'Asian', 'Cafe', 'Organic'];

// Cities with coordinates
const CITIES: { name: string; latitude: number; longitude: number }[] = [
  { name: 'All', latitude: 20.5937, longitude: 78.9629 },
  { name: 'Mumbai', latitude: 19.076, longitude: 72.8777 },
  { name: 'Chennai', latitude: 13.0827, longitude: 80.2707 },
  { name: 'Bangalore', latitude: 12.9716, longitude: 77.5946 },
  { name: 'Delhi', latitude: 28.6139, longitude: 77.209 },
  { name: 'Pune', latitude: 18.5204, longitude: 73.8567 },
  { name: 'Hyderabad', latitude: 17.385, longitude: 78.4867 },
  { name: 'Kolkata', latitude: 22.5726, longitude: 88.3639 },
];

const DEFAULT_REGION = {
  latitude: 19.076,
  longitude: 72.8777,
  latitudeDelta: 0.12,
  longitudeDelta: 0.12,
};

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const mapRef = useRef<AppMapViewRef>(null);
  const router = useRouter();
  const [mapExpanded, setMapExpanded] = useState(false);
  const [listExpanded, setListExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [page, setPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState(CITIES[0]); // All by default, Mumbai if no location
  const [showCityPicker, setShowCityPicker] = useState(false);
  const lastScrollY = useRef(0);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch restaurants from API
  const fetchRestaurants = useCallback(async (pageNum: number, reset = false) => {
    if (reset) setLoading(true);
    else setLoadingMore(true);

    try {
      const params: any = { page: pageNum, limit: 10 };
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (selectedCity.name !== 'All') params.city = selectedCity.name;
      if (activeFilter) {
        params.cuisineType = activeFilter;
      }

      const response = await restaurantsApi.getAll(params);
      const mapped: Restaurant[] = response.data.map((r: any) => ({
        id: String(r.id),
        name: r.name,
        address: r.address,
        city: r.city,
        latitude: parseFloat(r.latitude),
        longitude: parseFloat(r.longitude),
        rating: parseFloat(r.rating),
        imageUrl: r.photos?.[0] ?? undefined,
        cuisineTypes: r.cuisineType,
        veganOptionsCount: r.totalReviews,
        isVerified: r.isVerified,
      }));

      if (reset || pageNum === 1) {
        setRestaurants(mapped);
      } else {
        setRestaurants(prev => [...prev, ...mapped]);
      }
      setHasNextPage(response.hasNextPage);
      setPage(pageNum);
    } catch {
      if (reset) setRestaurants([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [searchQuery, activeFilter, selectedCity]);

  // Initial fetch and refetch on filter/city change
  useEffect(() => {
    fetchRestaurants(1, true);
  }, [activeFilter, selectedCity]);

  // Debounced search (skip initial render)
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      fetchRestaurants(1, true);
    }, 500);
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, [searchQuery]);

  // Center map on selected city
  useEffect(() => {
    if (selectedCity && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: selectedCity.latitude,
        longitude: selectedCity.longitude,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      });
    }
  }, [selectedCity]);

  // Load more on scroll
  const handleLoadMore = useCallback(() => {
    if (!loadingMore && hasNextPage) {
      fetchRestaurants(page + 1);
    }
  }, [loadingMore, hasNextPage, page, fetchRestaurants]);

  // Use fetched data
  const displayRestaurants = restaurants;

  // Animated map height
  const animatedMapHeight = useSharedValue(MAP_HEIGHT_COLLAPSED);

  const mapAnimatedStyle = useAnimatedStyle(() => ({
    height: animatedMapHeight.value,
  }));

  const expandMap = useCallback(() => {
    if (!mapExpanded) {
      setMapExpanded(true);
      setListExpanded(false);
      animatedMapHeight.value = withTiming(MAP_HEIGHT_EXPANDED, {
        duration: 600,
        easing: Easing.out(Easing.cubic),
      });
    }
  }, [mapExpanded, animatedMapHeight]);

  const collapseMap = useCallback(() => {
    if (mapExpanded) {
      setMapExpanded(false);
      animatedMapHeight.value = withTiming(MAP_HEIGHT_COLLAPSED, {
        duration: 550,
        easing: Easing.inOut(Easing.cubic),
      });
    }
  }, [mapExpanded, animatedMapHeight]);

  const expandList = useCallback(() => {
    if (!listExpanded) {
      setListExpanded(true);
      setMapExpanded(false);
      animatedMapHeight.value = withTiming(0, {
        duration: 600,
        easing: Easing.out(Easing.cubic),
      });
    }
  }, [listExpanded, animatedMapHeight]);

  const collapseList = useCallback(() => {
    if (listExpanded) {
      setListExpanded(false);
      animatedMapHeight.value = withTiming(SCREEN_HEIGHT * 0.5, {
        duration: 550,
        easing: Easing.inOut(Easing.cubic),
      });
    }
  }, [listExpanded, animatedMapHeight]);

  const handleListScroll = useCallback(
    (event: { nativeEvent: { contentOffset: { y: number } } }) => {
      const currentY = event.nativeEvent.contentOffset.y;
      const isScrollingDown = currentY < lastScrollY.current;

      // Scrolling down and at or near the top — show map at 50%
      if (isScrollingDown && currentY <= 5 && listExpanded) {
        collapseList();
      }

      lastScrollY.current = currentY;
    },
    [listExpanded, collapseList],
  );

  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [locationEnabled, setLocationEnabled] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationEnabled(false);
        setSelectedCity(CITIES[1]); // Mumbai default when no location
        return;
      }

      setLocationEnabled(true);
      const location = await Location.getCurrentPositionAsync({});
      const coords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      setUserLocation(coords);

      // Center map on user's location
      setTimeout(() => {
        mapRef.current?.animateToRegion({
          ...coords,
          latitudeDelta: 0.06,
          longitudeDelta: 0.06,
        });
      }, 500);
    })();
  }, []);

  const handleMyLocation = useCallback(() => {
    if (userLocation && mapRef.current) {
      mapRef.current.animateToRegion({
        ...userLocation,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
    }
  }, [userLocation]);

  // Search is now server-side, just use displayRestaurants directly
  const isSearching = searchQuery.trim().length > 0;

  const renderRestaurantCard = useCallback(
    ({ item, index }: { item: Restaurant; index: number }) => (
      <Animated.View entering={FadeInDown.delay(index * 120).duration(500)}>
        <Pressable
          onPress={() => router.push(`/restaurant/${item.id}` as any)}
          style={({ pressed }) => [
            styles.card,
            { backgroundColor: colors.surfaceContainerLowest },
            Shadows.sm,
            pressed && styles.cardPressed,
          ]}
        >
          <View style={styles.cardImage}>
            {item.imageUrl ? (
              <Image
                source={{ uri: item.imageUrl }}
                style={styles.cardImageInner}
                contentFit="cover"
                transition={300}
              />
            ) : (
              <View style={[styles.cardImageInner, styles.cardImageFallback, { backgroundColor: colors.primaryContainer }]}>
                <MaterialIcons name="eco" size={32} color={colors.onPrimaryContainer} />
              </View>
            )}
          </View>
          <View style={styles.cardContent}>
            <Text style={[styles.cardTitle, { color: colors.primary }]} numberOfLines={1}>
              {(item.name || 'Restaurant').replace(/\b\w/g, c => c.toUpperCase())}
            </Text>
            <Text style={[styles.cardSubtitle, { color: colors.onSurfaceVariant }]} numberOfLines={1}>
              {[item.address, item.city].filter(Boolean).join(', ') || 'No address'}
            </Text>
            <View style={styles.cardMeta}>
              {item.rating > 0 && (
                <>
                  <MaterialIcons name="star" size={14} color={colors.tertiary} />
                  <Text style={[styles.cardMetaText, { color: colors.tertiary }]}>
                    {item.rating} rating
                  </Text>
                </>
              )}
              {item.veganOptionsCount > 0 && (
                <Text style={[styles.cardMetaText, { color: colors.outline }]}>
                  {item.rating > 0 ? ' • ' : ''}{item.veganOptionsCount} reviews
                </Text>
              )}
            </View>
          </View>
        </Pressable>
      </Animated.View>
    ),
    [colors],
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Map Section - animated height, fully interactive */}
      <Animated.View style={[styles.mapContainer, { paddingTop: insets.top }, mapAnimatedStyle]}>
        <AppMapView
          ref={mapRef}
          style={styles.map}
          initialLatitude={userLocation?.latitude ?? selectedCity.latitude}
          initialLongitude={userLocation?.longitude ?? selectedCity.longitude}
          latitudeDelta={0.12}
          longitudeDelta={0.12}
          showsUserLocation={locationEnabled}
          userLatitude={userLocation?.latitude}
          userLongitude={userLocation?.longitude}
          onPanDrag={expandMap}
          onMarkerPress={(id) => router.push(`/restaurant/${id}` as any)}
          pinColor={Colors.light.primary}
          markers={displayRestaurants.map((r) => ({
            id: r.id,
            latitude: r.latitude,
            longitude: r.longitude,
            title: r.name,
            description: `${r.veganOptionsCount} vegan dishes`,
            subtitle: `${r.address}, ${r.city}`,
            imageUrl: r.imageUrl,
          }))}
        />

        {/* My Location - bottom right */}
        <View style={styles.myLocationOverlay}>
          <Pressable onPress={handleMyLocation}>
            <View
              style={[
                styles.mapButton,
                { backgroundColor: colors.surfaceContainerLowest },
                Shadows.md,
              ]}
            >
              <MaterialIcons name="my-location" size={22} color={colors.primary} />
            </View>
          </Pressable>
        </View>

        {/* Collapse button - shown when expanded */}
        {(mapExpanded || listExpanded) && (
          <View style={styles.collapseOverlay}>
            <Pressable onPress={mapExpanded ? collapseMap : collapseList}>
              <View style={styles.dragPill} />
            </Pressable>
          </View>
        )}
      </Animated.View>

      {/* Bottom section - search sticks to top via stickyHeaderIndices */}
      <ScrollView
        style={styles.bottomSection}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}
        onScrollBeginDrag={expandList}
        onScroll={handleListScroll}
        scrollEventThrottle={16}
      >
        {/* Index 0 - sticky search header with drag handle */}
        <View
          style={[
            styles.searchHeader,
            { backgroundColor: colors.background },
          ]}
        >
          <View style={styles.dragHandle} />
          <View
            style={[
              styles.searchBar,
              { backgroundColor: colors.surfaceContainerLow },
            ]}
          >
            <MaterialIcons
              name="search"
              size={22}
              color={colors.outline}
              style={styles.searchIcon}
            />
            <TextInput
              style={[styles.searchInput, { color: colors.onSurface }]}
              placeholder="Where are you exploring today?"
              placeholderTextColor={`${colors.onSurfaceVariant}80`}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onFocus={expandList}
              returnKeyType="search"
              autoCorrect={false}
            />
          </View>
        </View>

        {/* Filter chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScrollRow}
          contentContainerStyle={styles.filterScrollContent}
        >
          {/* City chip */}
          <Pressable
            onPress={() => setShowCityPicker(!showCityPicker)}
            style={[styles.cuisineChip, { backgroundColor: colors.surfaceContainerLowest, borderWidth: 1, borderColor: colors.outlineVariant }]}
          >
            <MaterialIcons name="location-city" size={14} color={colors.primary} />
            <Text style={[styles.cuisineChipText, { color: colors.onSurface }]}>
              {selectedCity.name}
            </Text>
            <MaterialIcons name={showCityPicker ? 'expand-less' : 'expand-more'} size={16} color={colors.outline} />
          </Pressable>
          {CUISINE_FILTERS.map((filter) => (
            <Pressable
              key={filter}
              onPress={() => setActiveFilter(activeFilter === filter ? null : filter)}
              style={[
                styles.cuisineChip,
                { backgroundColor: activeFilter === filter ? colors.primaryContainer : colors.surfaceContainerHigh },
              ]}
            >
              {filter === 'Vegan' && <MaterialIcons name="eco" size={14} color={activeFilter === filter ? colors.onPrimaryContainer : colors.onSurface} />}
              <Text style={[styles.cuisineChipText, { color: activeFilter === filter ? colors.onPrimaryContainer : colors.onSurface }]}>
                {filter}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* City dropdown */}
        {showCityPicker && (
          <View style={[styles.cityDropdown, { backgroundColor: colors.surfaceContainerLowest, zIndex: 50 }, Shadows.md]}>
            {CITIES.map((city) => (
              <Pressable
                key={city.name}
                onPress={() => { setSelectedCity(city); setShowCityPicker(false); }}
                style={[
                  styles.cityOption,
                  { backgroundColor: city.name === selectedCity.name ? colors.primaryContainer : 'transparent' },
                ]}
              >
                <Text style={[styles.cityOptionText, { color: city.name === selectedCity.name ? colors.onPrimaryContainer : colors.onSurface }]}>
                  {city.name}
                </Text>
                {city.name === selectedCity.name && <MaterialIcons name="check" size={18} color={colors.onPrimaryContainer} />}
              </Pressable>
            ))}
          </View>
        )}

        {/* Loading state */}
        {loading ? (
          <View style={styles.skeletonList}>
            {[1, 2, 3, 4].map((i) => (
              <View key={i} style={[styles.skeletonCard, { backgroundColor: colors.surfaceContainerLow }]}>
                <View style={[styles.skeletonImage, { backgroundColor: colors.surfaceContainerHigh }]} />
                <View style={styles.skeletonContent}>
                  <View style={[styles.skeletonLine, styles.skeletonTitle, { backgroundColor: colors.surfaceContainerHigh }]} />
                  <View style={[styles.skeletonLine, styles.skeletonSubtitle, { backgroundColor: colors.surfaceContainerHigh }]} />
                  <View style={[styles.skeletonLine, styles.skeletonMeta, { backgroundColor: colors.surfaceContainerHigh }]} />
                </View>
              </View>
            ))}
          </View>
        ) : displayRestaurants.length > 0 ? (
          <>
            <View style={styles.listContent}>
              {displayRestaurants.map((item, index) => <View key={item.id}>{renderRestaurantCard({ item, index })}</View>)}
            </View>
            {loadingMore && (
              <View style={styles.loadingMore}>
                <Text style={[styles.loadingMoreText, { color: colors.outline }]}>Loading more...</Text>
              </View>
            )}
            {hasNextPage && !loadingMore && (
              <Pressable onPress={handleLoadMore} style={[styles.loadMoreButton, { backgroundColor: colors.surfaceContainerHigh }]}>
                <Text style={[styles.loadMoreText, { color: colors.primary }]}>Load More</Text>
              </Pressable>
            )}
          </>
        ) : (
          <View style={styles.emptyState}>
            <MaterialIcons name="restaurant" size={48} color={colors.outline} />
            <Text style={[styles.emptyTitle, { color: colors.onSurface }]}>
              No Restaurants Found
            </Text>
            <Text style={[styles.emptyText, { color: colors.onSurfaceVariant }]}>
              {isSearching
                ? `No results for "${searchQuery}"`
                : 'Try changing your city or filters'}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mapContainer: {
    width: '100%',
    overflow: 'hidden',
  },
  map: {
    flex: 1,
  },
  myLocationOverlay: {
    position: 'absolute',
    bottom: Spacing['3xl'],
    right: Layout.containerMargin,
  },
  collapseOverlay: {
    position: 'absolute',
    bottom: Spacing['3xl'],
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  dragPill: {
    width: 48,
    height: 5,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.8)',
  },
  mapButton: {
    width: 44,
    height: 44,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomSection: {
    flex: 1,
    borderTopLeftRadius: Radius['2xl'],
    borderTopRightRadius: Radius['2xl'],
    marginTop: -Spacing.lg,
  },
  searchHeader: {
    paddingHorizontal: Layout.containerMargin,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    borderTopLeftRadius: Radius['2xl'],
    borderTopRightRadius: Radius['2xl'],
  },
  dragHandle: {
    width: 36,
    height: 4,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(0,0,0,0.15)',
    alignSelf: 'center',
    marginBottom: Spacing.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.lg,
  },
  searchIcon: {
    marginRight: Spacing.md,
  },
  searchInput: {
    flex: 1,
    ...Typography.bodyMd,
    height: '100%',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Layout.containerMargin,
    marginBottom: Spacing.lg,
    marginTop: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.headlineMd,
  },
  sectionSubtitle: {
    ...Typography.labelMd,
  },
  listContent: {
    gap: Spacing.md,
    paddingHorizontal: Layout.containerMargin,
  },
  card: {
    flexDirection: 'row',
    borderRadius: Radius.xl,
    overflow: 'hidden',
    height: 110,
  },
  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  cardImage: {
    width: 110,
    height: '100%',
  },
  cardImageInner: {
    width: '100%',
    height: '100%',
  },
  cardImageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  cardTitle: {
    ...Typography.headlineSm,
    fontSize: 18,
    lineHeight: 22,
  },
  cardSubtitle: {
    ...Typography.labelMd,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  cardMetaText: {
    ...Typography.labelSm,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing['4xl'],
    gap: Spacing.md,
    paddingHorizontal: Layout.containerMargin,
  },
  skeletonList: {
    gap: Spacing.md,
  },
  skeletonCard: {
    flexDirection: 'row',
    borderRadius: Radius.xl,
    height: 110,
    overflow: 'hidden',
  },
  skeletonImage: {
    width: 110,
    height: '100%',
  },
  skeletonContent: {
    flex: 1,
    padding: Spacing.lg,
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  skeletonLine: {
    borderRadius: Radius.xs,
    height: 12,
  },
  skeletonTitle: {
    width: '70%',
    height: 16,
  },
  skeletonSubtitle: {
    width: '50%',
  },
  skeletonMeta: {
    width: '40%',
  },
  emptyTitle: {
    ...Typography.headlineSm,
  },
  emptyText: {
    ...Typography.bodyMd,
    textAlign: 'center',
  },
  filterScrollRow: {
    marginBottom: Spacing.lg,
  },
  filterScrollContent: {
    paddingHorizontal: Layout.containerMargin,
    gap: Spacing.sm,
  },
  cuisineChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
  },
  cuisineChipText: {
    ...Typography.labelMd,
  },
  cityDropdown: {
    borderRadius: Radius.xl,
    marginBottom: Spacing.md,
    paddingVertical: Spacing.sm,
    zIndex: 50,
    elevation: 10,
  },
  cityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    marginHorizontal: Spacing.sm,
  },
  cityOptionText: {
    ...Typography.labelLg,
  },
  loadingMore: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  loadingMoreText: {
    ...Typography.labelMd,
  },
  loadMoreButton: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    marginHorizontal: Layout.containerMargin,
    borderRadius: Radius.full,
    marginTop: Spacing.md,
  },
  loadMoreText: {
    ...Typography.labelMd,
    fontWeight: '600',
  },
});
