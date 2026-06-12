import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Colors } from '@/constants/colors';
import { Shadows } from '@/constants/shadows';
import { Layout, Radius, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

const MOCK_SAVED = [
  {
    id: '1',
    name: 'Carrots',
    address: 'Nungambakkam, Chennai',
    cuisine: 'Vegan, Health Food',
    rating: 4.6,
    veganDishes: 15,
    distance: '1.5km',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDXYKNRWU4RrlS4R02JAA4a8VGDXLM6McsqPDhEnLZC-pCJuc7cxILJpfKP0h12_LmsxJ85wrWKSDOwNFSR7juIFisG6RzLmqTqj2UPwULSnUOUBKxEzzDNl8j7v6gjfCieu2zdBxPtGIsEd92kb6bSaz7KjJ85ghZyEUo69EiDqNgGAQBFX-u7hmHpmUauyfsk8Q_0gqoZ2X0pDcIKdsK697uRd2bNIA7Ojk8YaBY9h-1aGCjeGcA4rwSc3Vu9MNUfChnLCpvkMH8',
  },
  {
    id: '2',
    name: 'The Harvest Cafe',
    address: 'Adyar, Chennai',
    cuisine: 'Organic, Cafe',
    rating: 4.5,
    veganDishes: 8,
    distance: '3.2km',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuA4_yU2ZONnxrYs71qtXtc6G909jmg3YqkfvTnCiCk2ZfiRuXv-2xQnNA8z7Vhq9WG-lFiy1jXXAHhyGfNsoTqR0-B_uS48MzbmHTCb-j4Ozv23PcWiOtiauosQ-C4EgkRu-uCyPTlsEN1zBhaEHSvQozi2tYy42AuIXJ1HwTUPTq7A6UB4rqPtoOftggmcK1PZB7sgPfQW_L7Zz0jbOfuqzWB31OY983saO6KsF0BuR4NyoU1MHR2e9GWOqbrZsJeJuTyn9hwXseM',
  },
  {
    id: '3',
    name: 'Green Theory',
    address: 'Anna Nagar, Chennai',
    cuisine: 'Raw, Smoothies',
    rating: 4.8,
    veganDishes: 20,
    distance: '4.5km',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCoiwNx49JrUZSDeZ19Ly0aGT21FDQP2jy3ky9c1-yrEbezl_TqpTxLJ5gAbCaY8PRH4gRBTTJF8nqC3HL1ye58dJABR6Wpj99KBSyCThyJgt655CBeFmKaSvi7g_4RzwcmgOBQfJLOzHezJoLbO6ZTFfnN2pu6jIgZYWyFWXRK8BK-iAcCSTLDyWIEA3oDhlMCvY60bWWNTnbY5AJFg72jsXjpAwEF-u9FA3Jsvy-xbutqzLaOhx0QZ6ffIv3LwNoNj1n7WT6Zx7g',
  },
  {
    id: '4',
    name: 'Paradigm Shift',
    address: 'Alwarpet, Chennai',
    cuisine: 'Continental, Vegan',
    rating: 4.7,
    veganDishes: 7,
    distance: '2.8km',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDXYKNRWU4RrlS4R02JAA4a8VGDXLM6McsqPDhEnLZC-pCJuc7cxILJpfKP0h12_LmsxJ85wrWKSDOwNFSR7juIFisG6RzLmqTqj2UPwULSnUOUBKxEzzDNl8j7v6gjfCieu2zdBxPtGIsEd92kb6bSaz7KjJ85ghZyEUo69EiDqNgGAQBFX-u7hmHpmUauyfsk8Q_0gqoZ2X0pDcIKdsK697uRd2bNIA7Ojk8YaBY9h-1aGCjeGcA4rwSc3Vu9MNUfChnLCpvkMH8',
  },
  {
    id: '5',
    name: 'Soy Soi',
    address: 'Besant Nagar, Chennai',
    cuisine: 'Asian, Thai',
    rating: 4.4,
    veganDishes: 6,
    distance: '3.8km',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuA4_yU2ZONnxrYs71qtXtc6G909jmg3YqkfvTnCiCk2ZfiRuXv-2xQnNA8z7Vhq9WG-lFiy1jXXAHhyGfNsoTqR0-B_uS48MzbmHTCb-j4Ozv23PcWiOtiauosQ-C4EgkRu-uCyPTlsEN1zBhaEHSvQozi2tYy42AuIXJ1HwTUPTq7A6UB4rqPtoOftggmcK1PZB7sgPfQW_L7Zz0jbOfuqzWB31OY983saO6KsF0BuR4NyoU1MHR2e9GWOqbrZsJeJuTyn9hwXseM',
  },
];

export function SavedRestaurantsSheet() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const router = useRouter();
  const [items, setItems] = useState(MOCK_SAVED);

  const handleRemove = (id: string, name: string) => {
    Alert.alert('Remove Restaurant', `Remove "${name}" from saved?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => setItems((prev) => prev.filter((i) => i.id !== id)),
      },
    ]);
  };

  if (items.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={[styles.title, { color: colors.onSurface }]}>Saved Restaurants</Text>
        <View style={styles.empty}>
          <MaterialIcons name="bookmark-border" size={48} color={colors.outline} />
          <Text style={[styles.emptyText, { color: colors.onSurfaceVariant }]}>
            No saved restaurants yet
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.onSurface }]}>Saved Restaurants</Text>

      <View style={styles.listContent}>
        {items.map((item) => (
          <View key={item.id} style={styles.cardWrapper}>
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
                <Image
                  source={{ uri: item.imageUrl }}
                  style={styles.cardImageInner}
                  contentFit="cover"
                  transition={300}
                />
              </View>
              <View style={styles.cardContent}>
                <Text style={[styles.cardTitle, { color: colors.primary }]} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={[styles.cardSubtitle, { color: colors.onSurfaceVariant }]} numberOfLines={1}>
                  {item.address}
                </Text>
                <View style={styles.cardMeta}>
                  <MaterialIcons name="star" size={14} color={colors.tertiary} />
                  <Text style={[styles.cardMetaText, { color: colors.tertiary }]}>
                    {item.veganDishes} vegan dishes {'\u2022'} {item.distance}
                  </Text>
                </View>
              </View>
            </Pressable>
            {/* Remove button */}
            <Pressable
              onPress={() => handleRemove(item.id, item.name)}
              style={({ pressed }) => [
                styles.removeButton,
                { backgroundColor: colors.errorContainer, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <MaterialIcons name="close" size={14} color={colors.error} />
            </Pressable>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Layout.containerMargin,
    paddingBottom: Spacing['3xl'],
  },
  title: {
    ...Typography.headlineSm,
    textAlign: 'center',
    marginBottom: Spacing['2xl'],
  },
  listContent: {
    gap: Spacing.md,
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
  cardWrapper: {
    position: 'relative',
  },
  removeButton: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    width: 26,
    height: 26,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing['4xl'],
    gap: Spacing.md,
  },
  emptyText: {
    ...Typography.bodyMd,
  },
});
