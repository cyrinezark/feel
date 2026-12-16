import { useLocalSearchParams } from 'expo-router';

import { MindScreen } from '@/features/mind/ui/mind-screen';

export default function MindRoute() {
  // "Something happened?" on Today opens the form directly.
  const { log } = useLocalSearchParams<{ log?: string }>();
  return <MindScreen key={log ?? 'mind'} startLogging={log === '1'} />;
}
