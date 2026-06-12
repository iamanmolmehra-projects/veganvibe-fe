import { useLocalSearchParams } from 'expo-router';

import { RestaurantDetailScreen } from '@/screens/restaurant';

export default function RestaurantRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <RestaurantDetailScreen id={id ?? '1'} />;
}
