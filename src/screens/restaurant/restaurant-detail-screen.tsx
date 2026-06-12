import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Linking,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    useColorScheme,
    View
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';
import { Shadows } from '@/constants/shadows';
import { Layout, Radius, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';
import type { ApiRestaurantDetail } from '@/lib/api';
import { restaurantsApi } from '@/lib/api';

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  imageUrl?: string;
  category: string;
  categoryIcon: keyof typeof MaterialIcons.glyphMap;
  type: 'vegan' | 'adaptable';
  veganTip?: string;
  upvotes: number;
  downvotes: number;
}

interface RestaurantInfo {
  name: string;
  subtitle: string;
  imageUrl: string;
  openUntil: string;
  address: string;
  city: string;
  phone: string;
  rating: number;
  reviewCount: number;
  veganDishes: number;
  distance: string;
  latitude: number;
  longitude: number;
}

interface RestaurantDetailProps {
  id: string;
}

const MOCK_RESTAURANTS: Record<string, RestaurantInfo> = {
  '1': {
    name: 'Carrots',
    subtitle: 'Vegan & Health Food',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDXYKNRWU4RrlS4R02JAA4a8VGDXLM6McsqPDhEnLZC-pCJuc7cxILJpfKP0h12_LmsxJ85wrWKSDOwNFSR7juIFisG6RzLmqTqj2UPwULSnUOUBKxEzzDNl8j7v6gjfCieu2zdBxPtGIsEd92kb6bSaz7KjJ85ghZyEUo69EiDqNgGAQBFX-u7hmHpmUauyfsk8Q_0gqoZ2X0pDcIKdsK697uRd2bNIA7Ojk8YaBY9h-1aGCjeGcA4rwSc3Vu9MNUfChnLCpvkMH8',
    openUntil: '10:00 PM',
    address: 'No.45, Khader Nawaz Khan Rd, Nungambakkam',
    city: 'Chennai',
    phone: '+91 44 2833 1234',
    rating: 4.6,
    reviewCount: 128,
    veganDishes: 15,
    distance: '1.5km',
    latitude: 13.0604,
    longitude: 80.2425,
  },
  '2': {
    name: 'The Harvest Cafe',
    subtitle: 'Organic & Cafe',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA4_yU2ZONnxrYs71qtXtc6G909jmg3YqkfvTnCiCk2ZfiRuXv-2xQnNA8z7Vhq9WG-lFiy1jXXAHhyGfNsoTqR0-B_uS48MzbmHTCb-j4Ozv23PcWiOtiauosQ-C4EgkRu-uCyPTlsEN1zBhaEHSvQozi2tYy42AuIXJ1HwTUPTq7A6UB4rqPtoOftggmcK1PZB7sgPfQW_L7Zz0jbOfuqzWB31OY983saO6KsF0BuR4NyoU1MHR2e9GWOqbrZsJeJuTyn9hwXseM',
    openUntil: '9:00 PM',
    address: '12, 2nd Main Rd, Adyar',
    city: 'Chennai',
    phone: '+91 44 2441 5678',
    rating: 4.5,
    reviewCount: 86,
    veganDishes: 8,
    distance: '3.2km',
    latitude: 13.0012,
    longitude: 80.2565,
  },
  '3': {
    name: 'Eco Kitchen',
    subtitle: 'South Indian & Vegan',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCoiwNx49JrUZSDeZ19Ly0aGT21FDQP2jy3ky9c1-yrEbezl_TqpTxLJ5gAbCaY8PRH4gRBTTJF8nqC3HL1ye58dJABR6Wpj99KBSyCThyJgt655CBeFmKaSvi7g_4RzwcmgOBQfJLOzHezJoLbO6ZTFfnN2pu6jIgZYWyFWXRK8BK-iAcCSTLDyWIEA3oDhlMCvY60bWWNTnbY5AJFg72jsXjpAwEF-u9FA3Jsvy-xbutqzLaOhx0QZ6ffIv3LwNoNj1n7WT6Zx7g',
    openUntil: '9:30 PM',
    address: '78, South Usman Rd, T. Nagar',
    city: 'Chennai',
    phone: '+91 44 2434 9012',
    rating: 4.3,
    reviewCount: 62,
    veganDishes: 10,
    distance: '2.1km',
    latitude: 13.0418,
    longitude: 80.2341,
  },
  '4': {
    name: 'Paradigm Shift',
    subtitle: 'Continental & Vegan',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDXYKNRWU4RrlS4R02JAA4a8VGDXLM6McsqPDhEnLZC-pCJuc7cxILJpfKP0h12_LmsxJ85wrWKSDOwNFSR7juIFisG6RzLmqTqj2UPwULSnUOUBKxEzzDNl8j7v6gjfCieu2zdBxPtGIsEd92kb6bSaz7KjJ85ghZyEUo69EiDqNgGAQBFX-u7hmHpmUauyfsk8Q_0gqoZ2X0pDcIKdsK697uRd2bNIA7Ojk8YaBY9h-1aGCjeGcA4rwSc3Vu9MNUfChnLCpvkMH8',
    openUntil: '11:00 PM',
    address: '23, TTK Rd, Alwarpet',
    city: 'Chennai',
    phone: '+91 44 2499 3456',
    rating: 4.7,
    reviewCount: 154,
    veganDishes: 7,
    distance: '2.8km',
    latitude: 13.0339,
    longitude: 80.2509,
  },
  '5': {
    name: 'Green Theory',
    subtitle: 'Raw & Smoothies',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA4_yU2ZONnxrYs71qtXtc6G909jmg3YqkfvTnCiCk2ZfiRuXv-2xQnNA8z7Vhq9WG-lFiy1jXXAHhyGfNsoTqR0-B_uS48MzbmHTCb-j4Ozv23PcWiOtiauosQ-C4EgkRu-uCyPTlsEN1zBhaEHSvQozi2tYy42AuIXJ1HwTUPTq7A6UB4rqPtoOftggmcK1PZB7sgPfQW_L7Zz0jbOfuqzWB31OY983saO6KsF0BuR4NyoU1MHR2e9GWOqbrZsJeJuTyn9hwXseM',
    openUntil: '8:00 PM',
    address: '56, 2nd Ave, Anna Nagar',
    city: 'Chennai',
    phone: '+91 44 2621 7890',
    rating: 4.8,
    reviewCount: 201,
    veganDishes: 20,
    distance: '4.5km',
    latitude: 13.0850,
    longitude: 80.2101,
  },
  '6': {
    name: 'Soy Soi',
    subtitle: 'Asian & Thai',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCoiwNx49JrUZSDeZ19Ly0aGT21FDQP2jy3ky9c1-yrEbezl_TqpTxLJ5gAbCaY8PRH4gRBTTJF8nqC3HL1ye58dJABR6Wpj99KBSyCThyJgt655CBeFmKaSvi7g_4RzwcmgOBQfJLOzHezJoLbO6ZTFfnN2pu6jIgZYWyFWXRK8BK-iAcCSTLDyWIEA3oDhlMCvY60bWWNTnbY5AJFg72jsXjpAwEF-u9FA3Jsvy-xbutqzLaOhx0QZ6ffIv3LwNoNj1n7WT6Zx7g',
    openUntil: '10:30 PM',
    address: '34, 3rd Cross, Besant Nagar',
    city: 'Chennai',
    phone: '+91 44 2491 2345',
    rating: 4.4,
    reviewCount: 94,
    veganDishes: 6,
    distance: '3.8km',
    latitude: 12.9988,
    longitude: 80.2668,
  },
};

const MOCK_MENUS: Record<string, MenuItem[]> = {
  '1': [
    { id: 'm1', name: 'Avocado Toast', description: 'Sourdough, smashed avocado, heirloom tomatoes, radish, microgreens.', price: '₹249', imageUrl: 'https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?w=400&h=300&fit=crop', category: 'Starters', categoryIcon: 'restaurant', type: 'vegan', upvotes: 24, downvotes: 1 },
    { id: 'm2', name: 'Hummus Platter', description: 'Classic hummus with warm pita, olives, pickled veggies, and za\'atar oil.', price: '₹199', imageUrl: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?w=400&h=300&fit=crop', category: 'Starters', categoryIcon: 'restaurant', type: 'vegan', upvotes: 18, downvotes: 0 },
    { id: 'm3', name: 'Spring Rolls', description: 'Fresh rice paper rolls with tofu, mango, mint, and peanut dipping sauce.', price: '₹179', imageUrl: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=400&h=300&fit=crop', category: 'Starters', categoryIcon: 'restaurant', type: 'vegan', upvotes: 15, downvotes: 2 },
    { id: 'm4', name: 'Smoothie Bowl', description: 'Acai base, homemade granola, seasonal fruits, honey drizzle.', price: '₹299', imageUrl: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=400&h=300&fit=crop', category: 'Smoothies', categoryIcon: 'local-drink', type: 'adaptable', veganTip: 'Ask to substitute honey with maple syrup and ensure the granola is agave-sweetened.', upvotes: 12, downvotes: 3 },
    { id: 'm5', name: 'Green Detox Juice', description: 'Spinach, cucumber, celery, green apple, ginger, and lemon.', price: '₹199', imageUrl: 'https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=400&h=300&fit=crop', category: 'Smoothies', categoryIcon: 'local-drink', type: 'vegan', upvotes: 20, downvotes: 0 },
    { id: 'm6', name: 'Classic Pancakes', description: 'Fluffy buttermilk style with whipped butter and maple syrup.', price: '₹229', imageUrl: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=300&fit=crop', category: 'Breakfast', categoryIcon: 'breakfast-dining', type: 'adaptable', veganTip: 'Request the buckwheat batter (GF & Vegan) and substitute butter for coconut cream.', upvotes: 8, downvotes: 2 },
    { id: 'm7', name: 'Overnight Oats', description: 'Rolled oats, almond milk, chia seeds, fresh berries, and almond butter.', price: '₹189', imageUrl: 'https://images.unsplash.com/photo-1517673400267-0251440c45dc?w=400&h=300&fit=crop', category: 'Breakfast', categoryIcon: 'breakfast-dining', type: 'vegan', upvotes: 22, downvotes: 1 },
    { id: 'm8', name: 'Buddha Bowl', description: 'Quinoa, roasted sweet potato, chickpeas, kale, tahini sauce.', price: '₹349', imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop', category: 'Mains', categoryIcon: 'dinner-dining', type: 'vegan', upvotes: 32, downvotes: 1 },
    { id: 'm9', name: 'Mushroom Risotto', description: 'Arborio rice, wild mushrooms, truffle oil, vegan parmesan.', price: '₹399', imageUrl: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=400&h=300&fit=crop', category: 'Mains', categoryIcon: 'dinner-dining', type: 'vegan', upvotes: 28, downvotes: 2 },
    { id: 'm10', name: 'Thai Green Curry', description: 'Coconut milk, vegetables, tofu, basil, jasmine rice.', price: '₹329', imageUrl: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=400&h=300&fit=crop', category: 'Mains', categoryIcon: 'dinner-dining', type: 'vegan', upvotes: 19, downvotes: 0 },
    { id: 'm11', name: 'Vegan Brownie', description: 'Rich dark chocolate brownie with walnuts, served warm.', price: '₹179', imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&h=300&fit=crop', category: 'Desserts', categoryIcon: 'cake', type: 'vegan', upvotes: 26, downvotes: 0 },
    { id: 'm12', name: 'Coconut Panna Cotta', description: 'Creamy coconut panna cotta with passion fruit coulis.', price: '₹219', imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&h=300&fit=crop', category: 'Desserts', categoryIcon: 'cake', type: 'vegan', upvotes: 14, downvotes: 1 },
  ],
};

const DEFAULT_MENU: MenuItem[] = [
  { id: 'm1', name: 'Garden Fresh Salad', description: 'Mixed greens, cherry tomatoes, avocado, lemon tahini dressing.', price: '₹249', imageUrl: '', category: 'Starters', categoryIcon: 'restaurant', type: 'vegan', upvotes: 18, downvotes: 1 },
  { id: 'm2', name: 'Crispy Cauliflower Bites', description: 'Spiced cauliflower florets, sriracha mayo, sesame seeds.', price: '₹219', imageUrl: '', category: 'Starters', categoryIcon: 'restaurant', type: 'adaptable', veganTip: 'Ask for vegan mayo (they have it on request). The cauliflower batter is already egg-free.', upvotes: 10, downvotes: 2 },
  { id: 'm3', name: 'Tom Yum Soup', description: 'Spicy Thai soup with mushrooms, lemongrass, galangal, lime.', price: '₹199', imageUrl: '', category: 'Starters', categoryIcon: 'restaurant', type: 'vegan', upvotes: 14, downvotes: 0 },
  { id: 'm4', name: 'Buddha Bowl', description: 'Quinoa, roasted sweet potato, chickpeas, kale, tahini sauce.', price: '₹349', imageUrl: '', category: 'Mains', categoryIcon: 'dinner-dining', type: 'vegan', upvotes: 28, downvotes: 1 },
  { id: 'm5', name: 'Mushroom Risotto', description: 'Arborio rice, wild mushrooms, truffle oil, parmesan shavings.', price: '₹399', imageUrl: '', category: 'Mains', categoryIcon: 'dinner-dining', type: 'adaptable', veganTip: 'Ask to skip parmesan and use nutritional yeast instead. Confirm vegetable stock is used.', upvotes: 12, downvotes: 3 },
  { id: 'm6', name: 'Jackfruit Tacos', description: 'Pulled jackfruit, pickled onions, avocado crema, corn tortillas.', price: '₹279', imageUrl: '', category: 'Mains', categoryIcon: 'dinner-dining', type: 'vegan', upvotes: 22, downvotes: 0 },
  { id: 'm7', name: 'Pad Thai', description: 'Rice noodles, tofu, bean sprouts, peanuts, tamarind sauce.', price: '₹299', imageUrl: '', category: 'Mains', categoryIcon: 'dinner-dining', type: 'adaptable', veganTip: 'Confirm no fish sauce is used — ask for soy sauce substitute. Skip the egg.', upvotes: 9, downvotes: 4 },
  { id: 'm8', name: 'Tropical Smoothie', description: 'Mango, pineapple, coconut milk, hint of turmeric.', price: '₹199', imageUrl: '', category: 'Drinks', categoryIcon: 'local-drink', type: 'vegan', upvotes: 16, downvotes: 0 },
  { id: 'm9', name: 'Matcha Oat Latte', description: 'Ceremonial matcha, oat milk, vanilla, lightly sweetened.', price: '₹229', imageUrl: '', category: 'Drinks', categoryIcon: 'local-drink', type: 'vegan', upvotes: 20, downvotes: 1 },
  { id: 'm10', name: 'Cold Press Juice', description: 'Carrot, orange, ginger, turmeric — immunity boost blend.', price: '₹179', imageUrl: '', category: 'Drinks', categoryIcon: 'local-drink', type: 'vegan', upvotes: 11, downvotes: 0 },
  { id: 'm11', name: 'Chocolate Lava Cake', description: 'Rich dark chocolate center with vanilla ice cream.', price: '₹249', imageUrl: '', category: 'Desserts', categoryIcon: 'cake', type: 'adaptable', veganTip: 'Ask for vegan version with coconut cream and dairy-free chocolate. Request sorbet instead of ice cream.', upvotes: 7, downvotes: 2 },
  { id: 'm12', name: 'Mango Sticky Rice', description: 'Sweet coconut sticky rice with fresh mango slices.', price: '₹189', imageUrl: '', category: 'Desserts', categoryIcon: 'cake', type: 'vegan', upvotes: 19, downvotes: 0 },
  { id: 'm13', name: 'Raw Energy Balls', description: 'Dates, almonds, cacao, coconut — no-bake bites.', price: '₹149', imageUrl: '', category: 'Desserts', categoryIcon: 'cake', type: 'vegan', upvotes: 13, downvotes: 1 },
];

export function RestaurantDetailScreen({ id }: RestaurantDetailProps) {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const router = useRouter();
  const [expandedTips, setExpandedTips] = useState<Set<string>>(new Set());
  const [activeFilter, setActiveFilter] = useState<'all' | 'vegan' | string>('all');
  const [restaurantData, setRestaurantData] = useState<ApiRestaurantDetail | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch restaurant detail from API
  useEffect(() => {
    (async () => {
      try {
        const data = await restaurantsApi.getById(Number(id));
        setRestaurantData(data);
      } catch {
        // Failed to load
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  // Map API data to display format
  const restaurant = restaurantData ? {
    name: (restaurantData.name ?? 'Restaurant').replace(/\b\w/g, (c: string) => c.toUpperCase()),
    subtitle: (restaurantData.cuisineType ?? []).join(' & ') || 'Restaurant',
    imageUrl: restaurantData.photos?.[0] ?? '',
    openUntil: restaurantData.openingHours?.mon ?? '',
    address: restaurantData.address ?? '',
    city: restaurantData.city ?? '',
    phone: restaurantData.phoneNumber ?? '',
    rating: restaurantData.rating ? parseFloat(restaurantData.rating) : 0,
    reviewCount: restaurantData.totalReviews ?? 0,
    veganDishes: restaurantData.dishes?.filter((d: any) => d.isVegan).length ?? 0,
    description: restaurantData.description ?? '',
    tags: restaurantData.tags ?? [],
  } : null;

  const menuItems: MenuItem[] = (restaurantData?.dishes ?? []).map((d: any) => ({
    id: String(d.id ?? 0),
    name: d.name ?? 'Unknown Dish',
    description: d.description ?? '',
    price: d.price ? `₹${d.price}` : '',
    imageUrl: d.imageUrl ?? '',
    category: d.menuCategory ?? 'Other',
    categoryIcon: 'restaurant' as keyof typeof MaterialIcons.glyphMap,
    type: d.isVegan ? 'vegan' as const : 'adaptable' as const,
    veganTip: d.isVegan ? undefined : 'Ask the restaurant for vegan preparation options.',
    upvotes: d.ratings ?? 0,
    downvotes: 0,
  }));

  // Get unique categories
  const categories = [...new Set(menuItems.map(i => i.category))];

  // Filter items based on active filter
  const filteredItems = menuItems.filter(item => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'vegan') return item.type === 'vegan';
    return item.category === activeFilter;
  });

  // Sort: vegan first
  const sortedMenuItems = [...filteredItems].sort((a, b) =>
    a.type === 'vegan' && b.type !== 'vegan' ? -1 : a.type !== 'vegan' && b.type === 'vegan' ? 1 : 0
  );

  const toggleTip = useCallback((itemId: string) => {
    setExpandedTips((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  }, []);

  const openMaps = useCallback(() => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${restaurantData?.latitude},${restaurantData?.longitude}`;
    Linking.openURL(url);
  }, [restaurant]);

  const callRestaurant = useCallback(() => {
    Linking.openURL(`tel:${restaurant?.phone ?? ''}`);
  }, [restaurant]);


  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!restaurant) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <MaterialIcons name="error-outline" size={48} color={colors.outline} />
        <Text style={[{ color: colors.onSurfaceVariant, marginTop: 12 }]}>Failed to load restaurant</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Back arrow - fixed over the image */}
      <View style={[styles.headerOverlay, { paddingTop: insets.top }]}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            { backgroundColor: 'rgba(0,0,0,0.4)' },
            pressed && { opacity: 0.7 },
          ]}
        >
          <MaterialIcons name="arrow-back" size={24} color="#fff" />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Full-bleed header image */}
        <View style={styles.headerImageContainer}>
          {restaurant.imageUrl ? (
            <Image source={{ uri: restaurant.imageUrl }} style={styles.headerImage} contentFit="cover" />
          ) : (
            <View style={[styles.headerImage, styles.headerImageFallback, { backgroundColor: colors.primaryContainer }]}>
              <MaterialIcons name="eco" size={56} color={colors.onPrimaryContainer} />
              <Text style={[styles.headerFallbackText, { color: colors.onPrimaryContainer }]}>{restaurant.name}</Text>
            </View>
          )}
        </View>
        {/* Info Card */}
        <Animated.View
          entering={FadeInDown.duration(400)}
          style={[styles.infoCard, { backgroundColor: colors.surfaceContainerLowest }, Shadows.md]}
        >
          <Text style={[styles.restaurantName, { color: colors.onSurface }]}>{restaurant.name}</Text>
          <Text style={[styles.restaurantSubtitle, { color: colors.onSurfaceVariant }]}>{restaurant.subtitle}</Text>

          <View style={styles.ratingRow}>
            <MaterialIcons name="star" size={18} color={colors.tertiary} />
            <Text style={[styles.ratingText, { color: colors.onSurface }]}>{restaurant.rating}</Text>
            <Text style={[styles.reviewCount, { color: colors.onSurfaceVariant }]}>({restaurant.reviewCount} reviews)</Text>
            <View style={styles.dotSeparator} />
            <MaterialIcons name="eco" size={16} color={colors.primary} />
            <Text style={[styles.veganCount, { color: colors.primary }]}>{restaurant.veganDishes} vegan dishes</Text>
          </View>

          <View style={[styles.detailsSection, { borderTopColor: colors.outlineVariant }]}>
            {restaurant.address ? (
              <Pressable style={styles.detailRow} onPress={openMaps}>
                <View style={[styles.detailIcon, { backgroundColor: colors.surfaceContainerLow }]}>
                  <MaterialIcons name="location-on" size={18} color={colors.primary} />
                </View>
                <View style={styles.detailContent}>
                  <Text style={[styles.detailLabel, { color: colors.onSurface }]}>{restaurant.address}</Text>
                  {restaurant.city ? <Text style={[styles.detailSub, { color: colors.onSurfaceVariant }]}>{restaurant.city}</Text> : null}
                </View>
                <MaterialIcons name="directions" size={20} color={colors.primary} />
              </Pressable>
            ) : null}

            {restaurant.phone ? (
              <Pressable style={styles.detailRow} onPress={callRestaurant}>
                <View style={[styles.detailIcon, { backgroundColor: colors.surfaceContainerLow }]}>
                  <MaterialIcons name="phone" size={18} color={colors.primary} />
                </View>
                <View style={styles.detailContent}>
                  <Text style={[styles.detailLabel, { color: colors.onSurface }]}>{restaurant.phone}</Text>
                  <Text style={[styles.detailSub, { color: colors.onSurfaceVariant }]}>Tap to call</Text>
                </View>
                <MaterialIcons name="call" size={20} color={colors.primary} />
              </Pressable>
            ) : null}

            {restaurant.openUntil ? (
              <View style={styles.detailRow}>
                <View style={[styles.detailIcon, { backgroundColor: colors.surfaceContainerLow }]}>
                  <MaterialIcons name="schedule" size={18} color={colors.primary} />
                </View>
                <View style={styles.detailContent}>
                  <Text style={[styles.detailLabel, { color: colors.onSurface }]}>Open until {restaurant.openUntil}</Text>
                  <Text style={[styles.detailSub, { color: colors.primary }]}>Open Now</Text>
                </View>
              </View>
            ) : null}
          </View>
        </Animated.View>

        {/* Tags */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.tagsRow}>
          <View style={[styles.tag, { backgroundColor: colors.primaryContainer }]}>
            <MaterialIcons name="verified" size={14} color={colors.onPrimaryContainer} />
            <Text style={[styles.tagText, { color: colors.onPrimaryContainer }]}>Verified</Text>
          </View>
          <View style={[styles.tag, { backgroundColor: colors.primaryContainer }]}>
            <MaterialIcons name="eco" size={14} color={colors.onPrimaryContainer} />
            <Text style={[styles.tagText, { color: colors.onPrimaryContainer }]}>Vegan Friendly</Text>
          </View>
          <View style={[styles.tag, { backgroundColor: colors.surfaceVariant }]}>
            <MaterialIcons name="delivery-dining" size={14} color={colors.onSurfaceVariant} />
            <Text style={[styles.tagText, { color: colors.onSurfaceVariant }]}>Delivery</Text>
          </View>
        </Animated.View>

        {/* Menu */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.menuSection}>
          {/* Menu header with filter */}
          <View style={styles.menuHeaderRow}>
            <Text style={[styles.menuTitle, { color: colors.onSurface }]}>Menu Items</Text>
          </View>

          {/* Filter chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={styles.filterRowContent}>
            <Pressable
              onPress={() => setActiveFilter('all')}
              style={[styles.filterChip, { backgroundColor: activeFilter === 'all' ? colors.primaryContainer : colors.surfaceContainerHigh }]}
            >
              <Text style={[styles.filterChipText, { color: activeFilter === 'all' ? colors.onPrimaryContainer : colors.onSurface }]}>All</Text>
            </Pressable>
            <Pressable
              onPress={() => setActiveFilter('vegan')}
              style={[styles.filterChip, { backgroundColor: activeFilter === 'vegan' ? colors.primaryContainer : colors.surfaceContainerHigh }]}
            >
              <MaterialIcons name="eco" size={14} color={activeFilter === 'vegan' ? colors.onPrimaryContainer : colors.onSurface} />
              <Text style={[styles.filterChipText, { color: activeFilter === 'vegan' ? colors.onPrimaryContainer : colors.onSurface }]}>Vegan Only</Text>
            </Pressable>
            {categories.map(cat => (
              <Pressable
                key={cat}
                onPress={() => setActiveFilter(cat)}
                style={[styles.filterChip, { backgroundColor: activeFilter === cat ? colors.primaryContainer : colors.surfaceContainerHigh }]}
              >
                <Text style={[styles.filterChipText, { color: activeFilter === cat ? colors.onPrimaryContainer : colors.onSurface }]}>{cat}</Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Vegan Options section - all vegan items */}
          <View style={styles.sectionLabel}>
            <MaterialIcons name="eco" size={16} color="#7CB342" />
            <Text style={styles.sectionLabelTextVegan}>
              Vegan Options ({filteredItems.filter(i => i.type === 'vegan').length})
            </Text>
            <Text style={[styles.sectionLabelCount, { color: colors.outline }]}>
              of {filteredItems.length} items
            </Text>
          </View>

          {filteredItems.filter(i => i.type === 'vegan').map((item, index) => (
            <Animated.View key={item.id} entering={FadeInDown.delay(index * 50).duration(300)}>
              <View style={[styles.menuCard, { backgroundColor: colors.surfaceContainerLowest }, Shadows.sm]}>
                <View style={styles.menuCardHeader}>
                  <View style={styles.menuCardTitleRow}>
                    <Text style={[styles.menuItemName, { color: colors.onSurface }]}>{item.name}</Text>
                    <View style={styles.veganBadge}>
                      <MaterialIcons name="eco" size={12} color="#7CB342" />
                      <Text style={styles.veganBadgeText}>Vegan</Text>
                    </View>
                  </View>
                  <Text style={[styles.menuItemPrice, { color: colors.primary }]}>{item.price}</Text>
                </View>
                <Text style={[styles.menuItemDescription, { color: colors.onSurfaceVariant }]}>{item.description}</Text>
                <View style={styles.menuCardBottom}>
                  <Text style={[styles.menuItemCategory, { color: colors.outline }]}>{item.category}</Text>
                  <View style={styles.votesRow}>
                    <Pressable style={styles.voteButton}>
                      <MaterialIcons name="thumb-up" size={14} color={colors.primary} />
                      <Text style={[styles.voteCount, { color: colors.primary }]}>{item.upvotes}</Text>
                    </Pressable>
                    <Pressable style={styles.voteButton}>
                      <MaterialIcons name="thumb-down" size={14} color={colors.outline} />
                      <Text style={[styles.voteCount, { color: colors.outline }]}>{item.downvotes}</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            </Animated.View>
          ))}

          {/* Full menu by category - all items */}
          {Object.entries(
            filteredItems.reduce((acc, item) => {
              if (!acc[item.category]) acc[item.category] = [];
              acc[item.category].push(item);
              return acc;
            }, {} as Record<string, MenuItem[]>)
          ).map(([category, items]) => {
            const sorted = [...items].sort((a, b) => a.type === 'vegan' ? -1 : b.type === 'vegan' ? 1 : 0);
            return (
              <View key={category} style={{ marginTop: Spacing['2xl'] }}>
                <View style={styles.categoryLabel}>
                  <Text style={[styles.categoryLabelText, { color: colors.onSurface }]}>{category}</Text>
                  <Text style={[styles.categoryCount, { color: colors.outline }]}>{items.length} items</Text>
                </View>
                {sorted.map((item, index) => (
                  <Animated.View key={item.id} entering={FadeInDown.delay(index * 50).duration(300)}>
                    <View style={[styles.menuCard, { backgroundColor: colors.surfaceContainerLowest }, Shadows.sm]}>
                      <View style={styles.menuCardHeader}>
                        <View style={styles.menuCardTitleRow}>
                          <Text style={[styles.menuItemName, { color: colors.onSurface }]}>{item.name}</Text>
                          {item.type === 'vegan' ? (
                            <View style={styles.veganBadge}>
                              <MaterialIcons name="eco" size={12} color="#7CB342" />
                              <Text style={styles.veganBadgeText}>Vegan</Text>
                            </View>
                          ) : (
                            <View style={styles.adaptableBadge}>
                              <Text style={styles.adaptableBadgeText}>Adaptable</Text>
                            </View>
                          )}
                        </View>
                        <Text style={[styles.menuItemPrice, { color: colors.primary }]}>{item.price}</Text>
                      </View>
                      <Text style={[styles.menuItemDescription, { color: colors.onSurfaceVariant }]}>{item.description}</Text>
                      {item.type === 'adaptable' && item.veganTip && (
                        <View style={styles.tipSection}>
                          <Pressable onPress={() => toggleTip(item.id)} style={styles.tipButton}>
                            <MaterialIcons name="help-outline" size={16} color={colors.primary} />
                            <Text style={[styles.tipButtonText, { color: colors.primary }]}>How to make vegan?</Text>
                          </Pressable>
                          {expandedTips.has(item.id) && (
                            <View style={[styles.tipContent, { backgroundColor: colors.surfaceContainerLow }]}>
                              <Text style={[styles.tipText, { color: colors.onSurfaceVariant }]}>{item.veganTip}</Text>
                            </View>
                          )}
                        </View>
                      )}
                      <View style={styles.menuCardBottom}>
                        <View style={styles.votesRow}>
                          <Pressable style={styles.voteButton}>
                            <MaterialIcons name="thumb-up" size={14} color={colors.primary} />
                            <Text style={[styles.voteCount, { color: colors.primary }]}>{item.upvotes}</Text>
                          </Pressable>
                          <Pressable style={styles.voteButton}>
                            <MaterialIcons name="thumb-down" size={14} color={colors.outline} />
                            <Text style={[styles.voteCount, { color: colors.outline }]}>{item.downvotes}</Text>
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  </Animated.View>
                ))}
              </View>
            );
          })}
        </Animated.View>

        {/* Verification */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)} style={[styles.verifySection, { borderColor: colors.outlineVariant }]}>
          <Text style={[styles.verifyTitle, { color: colors.onBackground }]}>Is this menu correct?</Text>
          <Text style={[styles.verifySubtitle, { color: colors.onSurfaceVariant }]}>Help the community by verifying these vegan options.</Text>
          <View style={styles.verifyButtons}>
            <Pressable style={[styles.verifyButtonPrimary, { backgroundColor: colors.primary }]}>
              <Text style={[styles.verifyButtonText, { color: colors.onPrimary }]}>Yes</Text>
            </Pressable>
            <Pressable style={[styles.verifyButtonOutline, { borderColor: colors.primary }]}>
              <Text style={[styles.verifyButtonOutlineText, { color: colors.primary }]}>No</Text>
            </Pressable>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerImageContainer: { height: 220, width: '100%' },
  headerImage: { width: '100%', height: '100%' },
  headerImageFallback: { alignItems: 'center', justifyContent: 'center', gap: Spacing.md },
  headerFallbackText: { ...Typography.headlineMd, textAlign: 'center', paddingHorizontal: Spacing['2xl'] },
  headerOverlay: { position: 'absolute', top: 0, left: 0, right: 0, padding: Spacing.lg, zIndex: 10 },
  backButton: { width: 40, height: 40, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center' },
  infoCard: { marginHorizontal: Layout.containerMargin, marginTop: -Spacing['3xl'], borderRadius: Radius.xl, padding: Spacing.lg },
  restaurantName: { ...Typography.headlineMd },
  restaurantSubtitle: { ...Typography.labelMd, marginTop: Spacing.xxs },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginTop: Spacing.md },
  ratingText: { ...Typography.labelLg },
  reviewCount: { ...Typography.labelSm },
  dotSeparator: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#999', marginHorizontal: Spacing.xs },
  veganCount: { ...Typography.labelSm },
  detailsSection: { marginTop: Spacing.lg, paddingTop: Spacing.lg, borderTopWidth: 1, gap: Spacing.md },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  detailIcon: { width: 36, height: 36, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  detailContent: { flex: 1, gap: Spacing.xxs },
  detailLabel: { ...Typography.labelMd },
  detailSub: { ...Typography.labelSm },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, paddingHorizontal: Layout.containerMargin, marginTop: Spacing.lg, marginBottom: Spacing['2xl'] },
  tag: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs + 2, borderRadius: Radius.full },
  tagText: { ...Typography.labelSm },
  menuSection: { paddingHorizontal: Layout.containerMargin },
  menuHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  menuTitle: { ...Typography.headlineSm },
  filterRow: { marginBottom: Spacing.lg, marginHorizontal: -Layout.containerMargin },
  filterRowContent: { paddingHorizontal: Layout.containerMargin, gap: Spacing.sm },
  filterChip: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: Radius.full },
  filterChipText: { ...Typography.labelMd },
  sectionLabel: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.lg },
  sectionLabelTextVegan: { ...Typography.labelLg, color: '#7CB342' },
  sectionLabelCount: { ...Typography.labelSm, marginLeft: 'auto' },
  sectionLabelText: { ...Typography.labelLg },
  categoryLabel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.lg, marginBottom: Spacing.sm, paddingHorizontal: Spacing.xs },
  categoryLabelText: { ...Typography.labelMd, fontWeight: '600' },
  categoryCount: { ...Typography.labelSm },
  menuCard: { borderRadius: Radius.lg, padding: Spacing.lg, marginBottom: Spacing.md },
  menuCardBody: { gap: Spacing.xs },
  menuCardHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: Spacing.xs },
  menuCardTitleRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' },
  menuCardFooter: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.xs },
  menuItemName: { ...Typography.labelLg },
  menuItemPrice: { ...Typography.labelLg, marginLeft: Spacing.sm },
  menuItemDescription: { ...Typography.bodySm, marginBottom: Spacing.xs },
  menuItemCategory: { ...Typography.labelSm },
  menuCardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.sm },
  votesRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  voteButton: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  voteCount: { ...Typography.labelSm },
  adaptableBadge: { backgroundColor: 'rgba(251,192,45,0.15)', paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: Radius.xs },
  adaptableBadgeText: { fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, color: '#7B5E00' },
  veganBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(124,179,66,0.1)', paddingHorizontal: Spacing.sm, paddingVertical: 3, borderRadius: Radius.xs },
  veganBadgeText: { fontSize: 11, fontWeight: '600', color: '#7CB342' },
  tipSection: { marginTop: Spacing.sm },
  tipButton: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  tipButtonText: { ...Typography.labelMd },
  tipContent: { marginTop: Spacing.sm, padding: Spacing.md, borderRadius: Radius.md },
  tipText: { ...Typography.bodySm, fontStyle: 'italic', lineHeight: 20 },
  verifySection: { marginHorizontal: Layout.containerMargin, marginTop: Spacing['3xl'], padding: Spacing['2xl'], borderRadius: Radius['2xl'], borderWidth: 1, alignItems: 'center' },
  verifyTitle: { ...Typography.headlineSm, fontSize: 18, marginBottom: Spacing.xs },
  verifySubtitle: { ...Typography.labelMd, textAlign: 'center', marginBottom: Spacing.lg },
  verifyButtons: { flexDirection: 'row', gap: Spacing.lg },
  verifyButtonPrimary: { paddingHorizontal: Spacing['3xl'], paddingVertical: Spacing.md, borderRadius: Radius.full },
  verifyButtonText: { ...Typography.labelMd },
  verifyButtonOutline: { paddingHorizontal: Spacing['3xl'], paddingVertical: Spacing.md, borderRadius: Radius.full, borderWidth: 1.5 },
  verifyButtonOutlineText: { ...Typography.labelMd },
});
