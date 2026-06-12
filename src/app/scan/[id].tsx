import { useLocalSearchParams } from 'expo-router';

import { ScanDetailScreen } from '@/screens/scanned';

export default function ScanDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ScanDetailScreen id={id ?? '1'} />;
}
