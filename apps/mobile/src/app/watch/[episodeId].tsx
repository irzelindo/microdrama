import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { BackButton, EmptyState, Page, s } from '../../components/ui';
import { canPlayEpisode, findEpisode, findSeries } from '../../lib/catalogue';
import { StoryboardPlayer } from '../../features/player/StoryboardPlayer';
import { VideoEpisode } from '../../features/player/VideoEpisode';

export default function WatchScreen() {
  const { episodeId } = useLocalSearchParams<{ episodeId: string }>();
  const episode = findEpisode(typeof episodeId === 'string' ? episodeId : undefined);
  const series = episode ? findSeries(episode.seriesId) : undefined;
  if (!episode || !series) return <Page><BackButton /><EmptyState icon="film-outline" title="Chapter not found" description="Choose a chapter from the collection to start watching." action={{ label: 'Explore stories', onPress: () => router.replace('/search') }} /></Page>;
  if (!canPlayEpisode(episode)) return <Page><BackButton /><EmptyState icon="lock-closed-outline" title="The next chapter is on its way" description="This chapter is still in production. Explore our free opening chapters in the meantime." action={{ label: 'See free chapters', onPress: () => router.replace({ pathname: '/series/[id]', params: { id: series.id } }) }} /></Page>;
  return <Page><View style={s.row}><BackButton /><View style={{ flex: 1, gap: 5 }}><Text style={s.eyebrow}>CHAPTER {episode.number}</Text><Text style={[s.sectionTitle, { fontSize: 19 }]}>{episode.title}</Text><Text style={s.small}>{series.title}</Text></View></View>
    {episode.videoUrl ? <VideoEpisode key={episode.id} episode={episode} /> : <StoryboardPlayer key={episode.id} episode={episode} series={series} />}
  </Page>;
}
