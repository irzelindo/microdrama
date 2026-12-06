import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LibraryProvider, useLibrary } from '../lib/library';
import { colors } from '../theme';

export { ErrorBoundary } from 'expo-router';
export const unstable_settings = { initialRouteName: '(tabs)' };
function Routes() {
  const { hydrated, storageIssue } = useLibrary();
  if (!hydrated) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18, backgroundColor: colors.background }}><ActivityIndicator color={colors.accent} /><Text style={{ color: colors.muted }}>Opening your stories…</Text></View>;
  return <View style={{ flex: 1, backgroundColor: colors.background }}>
    {storageIssue && <Text accessibilityRole="alert" style={{ color: colors.danger, backgroundColor: colors.surface, padding: 12, fontSize: 12 }}>{storageIssue}</Text>}
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="series/[id]" />
      <Stack.Screen name="watch/[episodeId]" options={{ presentation: 'fullScreenModal' }} />
      <Stack.Screen name="membership" options={{ presentation: 'modal' }} />
    </Stack>
  </View>;
}
export default function RootLayout() {
  return <SafeAreaProvider><LibraryProvider><StatusBar style="light" /><Routes /></LibraryProvider></SafeAreaProvider>;
}
