import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Series } from '../types/content';
import { colors } from '../theme';
import { Artwork } from './Artwork';

export function StoryCard({ series, compact = false }: { series: Series; compact?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`Open ${series.title}`} onPress={() => router.push({ pathname: '/series/[id]', params: { id: series.id } })}
    style={({ pressed }) => [c.card, compact && { width: 170 }, pressed && { opacity: 0.8 }]}>
    <View><Artwork variant={series.artwork} height={compact ? 208 : 250} /><View style={c.badge}><Text style={c.badgeText}>{series.status === 'preview' ? 'FREE PILOT' : 'COMING SOON'}</Text></View></View>
    <Text style={c.title}>{series.title}</Text><Text style={c.meta}>{series.genre} · English</Text>
    {!compact && <Text style={c.tagline}>{series.tagline}</Text>}
  </Pressable>;
}
const c = StyleSheet.create({
  card: { gap: 7, flexGrow: 1, flexBasis: 150 },
  badge: { position: 'absolute', left: 12, top: 12, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 5, backgroundColor: '#101014D9' },
  badgeText: { fontSize: 8, fontWeight: '700', letterSpacing: 1, color: colors.lime },
  title: { color: colors.text, fontSize: 16, lineHeight: 21, fontWeight: '600' }, meta: { color: colors.muted, fontSize: 11 }, tagline: { fontSize: 12, color: colors.muted, lineHeight: 19 },
});
