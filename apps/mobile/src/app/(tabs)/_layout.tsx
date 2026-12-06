import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { IconName } from '../../components/ui';
import { Icon } from '../../components/ui';
import { colors } from '../../theme';

const icons: Record<string, IconName> = { index: 'play-circle-outline', search: 'search-outline', library: 'bookmark-outline', profile: 'person-circle-outline' };
export default function TabLayout() {
  const insets = useSafeAreaInsets();
  return <Tabs screenOptions={({ route }) => ({
    headerShown: false, tabBarActiveTintColor: colors.accent, tabBarInactiveTintColor: colors.muted,
    tabBarStyle: { backgroundColor: colors.background, borderTopColor: colors.border, height: 68 + insets.bottom, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 10) },
    tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
    tabBarIcon: ({ color }) => <Icon name={icons[route.name] ?? 'ellipse-outline'} color={typeof color === 'string' ? color : colors.muted} size={23} />,
  })}>
    <Tabs.Screen name="index" options={{ title: 'Discover' }} />
    <Tabs.Screen name="search" options={{ title: 'Explore' }} />
    <Tabs.Screen name="library" options={{ title: 'My library' }} />
    <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
  </Tabs>;
}
