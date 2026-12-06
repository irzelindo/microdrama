import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Artwork } from '../../components/Artwork';
import { BackButton, Button, Chip, EmptyState, Icon, IconButton, Page, Section, s } from '../../components/ui';
import { canPlayEpisode, findSeries, resumeEpisode } from '../../lib/catalogue';
import { useLibrary } from '../../lib/library';
import { colors } from '../../theme';

export default function SeriesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const series = findSeries(typeof id === 'string' ? id : undefined);
  const { state, toggleSaved } = useLibrary();
  if (!series) return <Page><BackButton /><EmptyState icon="film-outline" title="This story isn’t here" description="Explore the collection to find your next story." action={{ label: 'Explore stories', onPress: () => router.replace('/search') }} /></Page>;
  const saved = state.savedIds.includes(series.id);
  const resume = resumeEpisode(series, state.progress);
  return <Page><View style={s.between}><BackButton /><Text style={s.eyebrow}>A MICRODRAMA ORIGINAL</Text><IconButton icon={saved ? 'bookmark' : 'bookmark-outline'} label={saved ? 'Remove from library' : 'Save to library'} onPress={() => toggleSaved(series.id)} selected={saved} /></View>
    <Artwork variant={series.artwork} height={275} />
    <View style={{ gap: 14 }}><Text accessibilityRole="header" style={s.title}>{series.title}</Text><Text style={[s.body, { color: colors.accent }]}>{series.tagline}</Text><View style={s.wrap}><Chip label={series.genre} /><Chip label="English" /><Chip label={series.status === 'preview' ? 'Storyboard preview' : 'In development'} /></View></View>
    <Text style={s.body}>{series.synopsis}</Text>
    {resume ? <Button label={state.progress[resume.id] && !state.progress[resume.id].completed ? `Continue chapter ${resume.number}` : 'Start watching'} icon="play" onPress={() => router.push({ pathname: '/watch/[episodeId]', params: { episodeId: resume.id } })} /> : <View style={s.panel}><Text style={s.sectionTitle}>A story in the making.</Text><Text style={s.body}>This series is in development. Save it to your library for later.</Text><Button label={saved ? 'Saved to your library' : 'Save for later'} tone="secondary" icon={saved ? 'bookmark' : 'bookmark-outline'} onPress={() => toggleSaved(series.id)} /></View>}
    {series.episodes.length > 0 && <Section title="The chapters"><Text style={s.small}>3 free storyboard chapters · 12 chapters planned</Text>{series.episodes.map((episode) => {
      const progress = state.progress[episode.id]; const playable = canPlayEpisode(episode);
      return <Pressable key={episode.id} accessibilityRole="button" accessibilityLabel={`Chapter ${episode.number}: ${episode.title}${playable ? '' : ', coming soon'}`} onPress={() => playable ? router.push({ pathname: '/watch/[episodeId]', params: { episodeId: episode.id } }) : router.push('/membership')} style={({ pressed }) => [t.episode, pressed && { opacity: 0.7 }]}>
        <View style={t.number}><Text style={t.numberText}>{String(episode.number).padStart(2, '0')}</Text></View><View style={{ flex: 1, gap: 5 }}><Text style={[t.episodeTitle, !playable && { color: colors.muted }]}>{episode.title}</Text><Text style={s.small}>{playable ? `${Math.floor(episode.durationSeconds / 60)}:${String(episode.durationSeconds % 60).padStart(2, '0')} · ${progress?.completed ? 'Finished' : 'Free preview'}` : 'In production · Premium planned'}</Text></View><Icon name={playable ? progress?.completed ? 'checkmark-circle' : 'play-circle-outline' : 'lock-closed-outline'} size={24} color={playable ? colors.accent : colors.muted} />
      </Pressable>;
    })}</Section>}
    <Text style={s.small}>Story themes: {series.themes}</Text>
  </Page>;
}
const t = StyleSheet.create({ episode: { flexDirection: 'row', gap: 14, alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderColor: colors.border }, number: { width: 46, height: 50, backgroundColor: colors.surface, borderRadius: 11, alignItems: 'center', justifyContent: 'center' }, numberText: { color: colors.muted, fontSize: 15, fontWeight: '600' }, episodeTitle: { fontSize: 14, fontWeight: '600', color: colors.text } });
