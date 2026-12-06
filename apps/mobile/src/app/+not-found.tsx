import { router } from 'expo-router';
import { EmptyState, Page } from '../components/ui';
export default function NotFoundScreen() {
  return <Page><EmptyState icon="compass-outline" title="A chapter off the map" description="That page isn’t available. Your next story is still waiting." action={{ label: 'Back to stories', onPress: () => router.replace('/') }} /></Page>;
}
