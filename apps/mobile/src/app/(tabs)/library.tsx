import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { StoryCard } from '../../components/StoryCard';
import { Chip, EmptyState, Heading, Icon, Page, s } from '../../components/ui';
import { continueWatching, findEpisode, findSeries } from '../../lib/catalogue';
import { useLibrary } from '../../lib/library';
import { colors } from '../../theme';

export default function LibraryScreen() {
  const { state } = useLibrary();
  const [tab, setTab] = useState<'saved' | 'watching'>('saved');
  const saved = state.savedIds.map((id) => findSeries(id)!).filter(Boolean);
  const watching = continueWatching(state.progress);
  return <Page><Heading eyebrow="KEEP THE GOOD ONES CLOSE">My library</Heading><Text style={s.body}>Your stories, saved on this device.</Text>
    <View style={s.row}><Chip label={`Saved (${saved.length})`} selected={tab === 'saved'} onPress={() => setTab('saved')} /><Chip label="In progress" selected={tab === 'watching'} onPress={() => setTab('watching')} /></View>
    {tab === 'saved' ? saved.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>{saved.map((series) => <View key={series.id} style={{ width: 170 }}><StoryCard series={series} compact /></View>)}</View> : <EmptyState icon="bookmark-outline" title="Make room for a good story" description="Tap the bookmark on any series to keep it here. Your next favourite is waiting." action={{ label: 'Find a story', onPress: () => router.push('/search') }} />
      : watching.length ? watching.map((item) => { const episode = findEpisode(item.episodeId)!; return <Pressable accessibilityRole="button" accessibilityLabel={`Resume ${episode.title}`} key={item.episodeId} style={[s.panel, s.row]} onPress={() => router.push({ pathname: '/watch/[episodeId]', params: { episodeId: episode.id } })}><Icon name="play-circle-outline" size={36} color={colors.accent} /><View style={{ flex: 1, gap: 7 }}><Text style={{ color: colors.text, fontWeight: '600' }}>{episode.title}</Text><Text style={s.small}>Chapter {episode.number} · {Math.round(item.positionMs / (episode.durationSeconds * 10))}% complete</Text></View></Pressable>; }) : <EmptyState icon="play-circle-outline" title="Every story starts somewhere" description="Start a free chapter and pick it up here whenever you’re ready." action={{ label: 'Discover the pilot', onPress: () => router.push('/') }} />}
  </Page>;
}
