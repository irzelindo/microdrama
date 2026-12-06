import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Artwork } from '../../components/Artwork';
import { StoryCard } from '../../components/StoryCard';
import { Button, Chip, Icon, IconButton, Page, Section, s } from '../../components/ui';
import { catalogue, featuredSeries } from '../../data/catalogue';
import { continueWatching, findEpisode, findSeries, resumeEpisode } from '../../lib/catalogue';
import { useLibrary } from '../../lib/library';
import { colors } from '../../theme';

export default function DiscoverScreen() {
  const { state, toggleSaved } = useLibrary();
  const featured = featuredSeries;
  const resume = resumeEpisode(featured, state.progress);
  const ongoing = continueWatching(state.progress);
  const saved = state.savedIds.includes(featured.id);
  return <Page>
    <View style={s.between}><View style={s.row}><View style={d.logo}><Icon name="play" color={colors.background} size={17} /></View><Text style={d.wordmark}>microdrama<Text style={{ color: colors.accent }}>.</Text></Text></View><Chip label="EARLY ACCESS" /></View>
    <View style={{ gap: 8 }}><Text style={d.headline}>Big stories.{`\n`}Small episodes.</Text><Text style={s.body}>A little escape. A story worth staying for.</Text></View>
    <View style={d.hero}>
      <Artwork variant={featured.artwork} height={390} />
      <LinearGradient colors={['transparent', '#101015', '#101015']} style={d.heroContent}>
        <View style={s.row}><Text style={s.eyebrow}>THE FIRST ORIGINAL</Text><Text style={d.free}>3 FREE CHAPTERS</Text></View>
        <Text accessibilityRole="header" style={d.heroTitle}>{featured.title}</Text><Text style={d.tagline}>{featured.tagline}</Text>
        <View style={s.row}><Button label={state.progress[resume?.id ?? ''] ? 'Continue story' : 'Watch the pilot'} icon="play" style={{ flex: 1 }} onPress={() => resume && router.push({ pathname: '/watch/[episodeId]', params: { episodeId: resume.id } })} /><IconButton icon={saved ? 'bookmark' : 'bookmark-outline'} label={saved ? 'Remove featured story from library' : 'Save featured story'} selected={saved} onPress={() => toggleSaved(featured.id)} /></View>
        <Pressable accessibilityRole="button" accessibilityLabel="See series and episode list" onPress={() => router.push({ pathname: '/series/[id]', params: { id: featured.id } })}><Text style={d.details}>Series & episodes  →</Text></Pressable>
      </LinearGradient>
    </View>
    <View style={d.note}><Icon name="sparkles-outline" color={colors.accent} size={19} /><Text style={[s.small, { flex: 1 }]}>Meet the stories in storyboard form. Final illustrations and voice performances are on the way.</Text></View>
    {ongoing.length > 0 && <Section title="Pick up where you left off">{ongoing.slice(0, 2).map((item) => {
      const episode = findEpisode(item.episodeId)!; const series = findSeries(episode.seriesId)!;
      return <Pressable key={item.episodeId} accessibilityRole="button" accessibilityLabel={`Continue ${episode.title}`} style={d.continue} onPress={() => router.push({ pathname: '/watch/[episodeId]', params: { episodeId: episode.id } })}><Icon name="play-circle" color={colors.accent} size={36} /><View style={{ flex: 1, gap: 5 }}><Text style={d.continueTitle}>{series.title}</Text><Text style={s.small}>Chapter {episode.number} · {episode.title}</Text><View style={d.progress}><View style={[d.progressFill, { width: `${Math.min(100, item.positionMs / (episode.durationSeconds * 10))}%` }]} /></View></View></Pressable>;
    })}</Section>}
    <Section title="A new world, every story"><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 16 }}>{catalogue.map((series) => <StoryCard key={series.id} series={series} compact />)}</ScrollView></Section>
    <View style={s.panel}><Text style={s.eyebrow}>MADE FOR YOUR MOMENTS</Text><Text style={s.sectionTitle}>Headphones on.{`\n`}World off.</Text><Text style={s.body}>Original fiction, short chapters and English captions. Start a story without creating an account.</Text><Button tone="secondary" label="Explore stories" icon="arrow-forward" onPress={() => router.push('/search')} /></View>
  </Page>;
}
const d = StyleSheet.create({
  logo: { height: 29, width: 29, borderRadius: 9, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' }, wordmark: { color: colors.text, fontWeight: '700', fontSize: 22, letterSpacing: -1 },
  headline: { color: colors.text, fontSize: 40, lineHeight: 44, fontWeight: '700', letterSpacing: -1.6 },
  hero: { borderRadius: 23, overflow: 'hidden', borderWidth: 1, borderColor: colors.border, backgroundColor: '#101015' },
  heroContent: { padding: 22, gap: 14, marginTop: -145, paddingTop: 85 }, heroTitle: { color: colors.text, fontSize: 35, lineHeight: 39, letterSpacing: -1, fontWeight: '700', maxWidth: 400 },
  free: { color: colors.lime, fontSize: 10, letterSpacing: 0.7, flexShrink: 1 }, tagline: { color: '#CCC5D5', fontSize: 14 }, details: { color: colors.muted, fontSize: 12, textAlign: 'center', padding: 4 },
  note: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  continue: { padding: 16, gap: 14, borderRadius: 18, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center' }, continueTitle: { color: colors.text, fontWeight: '600', fontSize: 14 },
  progress: { height: 3, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden', marginTop: 5 }, progressFill: { height: 3, backgroundColor: colors.accent },
});
