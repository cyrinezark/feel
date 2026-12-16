import { useLocalSearchParams } from 'expo-router';

import { BodyScreen } from '@/features/body/ui/body-screen';

export default function BodyRoute() {
  const { section } = useLocalSearchParams<{ section?: string }>();
  return <BodyScreen open={section} />;
}
