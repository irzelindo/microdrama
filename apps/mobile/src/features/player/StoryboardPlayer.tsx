import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Artwork } from '../../components/Artwork';
import { Button, IconButton, s } from '../../components/ui';
import { nextFreeEpisode, sceneAtPosition } from '../../lib/catalogue';
import { useLibrary } from '../../lib/library';
import type { Episode, Series } from '../../types/content';
import { colors } from '../../theme';
import { useStoryboard } from './useStoryboard';

function timestamp(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
export function StoryboardPlayer({ episode, series }: { episode: Episode; series: Series }) {
  const { state, recordProgress } = useLibrary();
  const playback = useStoryboard(episode, state.progress[episode.id]?.positionMs ?? 0);
  const [captions, setCaptions] = useState(true);
  const position = useRef(playback.positionMs);
  const lastSaved = useRef(-1);
  useEffect(() => { position.current = playback.positionMs; }, [playback.positionMs]);
  useEffect(() => {
    const save = () => { if (position.current > 0 && position.current !== lastSaved.current) { lastSaved.current = position.current; recordProgress(episode.id, position.current); } };
    const timer = setInterval(save, 2000);
    return () => { clearInterval(timer); save(); };
  }, [episode.id, recordProgress]);
  useEffect(() => { if (playback.ended) recordProgress(episode.id, episode.durationSeconds * 1000); }, [playback.ended, episode.id, episode.durationSeconds, recordProgress]);
  const next = nextFreeEpisode(episode);
  const { current } = playback;
  return <View style={{ gap: 18 }}>
    <View style={p.frame}>
      <Artwork variant={series.artwork} height={460} />
      <LinearGradient colors={['#0C0C1000', '#0C0C10EE']} style={p.scene}>
        <Text style={s.eyebrow}>SCENE {current.index + 1} / {episode.scenes.length}</Text><Text accessibilityRole="header" style={p.sceneTitle}>{current.scene.title}</Text><Text style={p.setting}>{current.scene.setting}</Text>
        {captions && <View style={p.captionBox}><Text style={p.caption} testID="scene-caption">{current.scene.text}</Text></View>}
      </LinearGradient>
    </View>
    <View style={p.timeline} accessible accessibilityRole="progressbar" accessibilityLabel="Episode progress" accessibilityValue={{ min: 0, max: episode.durationSeconds, now: Math.floor(playback.positionMs / 1000) }} aria-valuemin={0} aria-valuemax={episode.durationSeconds} aria-valuenow={Math.floor(playback.positionMs / 1000)}><View style={[p.fill, { width: `${playback.positionMs / (episode.durationSeconds * 10)}%` }]} /></View>
    <View style={s.between}><Text style={s.small}>{timestamp(playback.positionMs)} / {timestamp(episode.durationSeconds * 1000)}</Text><Text style={s.small}>Storyboard preview</Text></View>
    <View style={[s.row, { justifyContent: 'center', gap: 18 }]}>
      <IconButton icon="play-skip-back" label="Previous scene" onPress={() => playback.seek(current.index === 0 ? 0 : sceneAtPosition(episode, current.startMs - 1)!.startMs)} />
      <Button label={playback.ended ? 'Replay' : playback.playing ? 'Pause' : 'Play'} icon={playback.playing ? 'pause' : 'play'} onPress={playback.togglePlayback} style={{ minWidth: 132 }} />
      <IconButton icon="play-skip-forward" label="Next scene" onPress={() => playback.seek(current.endMs)} />
    </View>
    <View style={[s.row, { justifyContent: 'center' }]}><IconButton icon={playback.narration ? 'volume-high' : 'volume-mute-outline'} label={playback.narration ? 'Disable device narration' : 'Enable device narration'} selected={playback.narration} onPress={playback.toggleNarration} /><IconButton icon="text" label={captions ? 'Hide captions' : 'Show captions'} selected={captions} onPress={() => setCaptions((value) => !value)} /></View>
    <Text style={[s.small, { textAlign: 'center' }]}>Original script · Optional narration uses your device’s voice.{`\n`}Final illustrations and voice performances are in production.</Text>
    {playback.speechError && <Text accessibilityRole="alert" style={[s.small, { color: colors.danger }]}>{playback.speechError}</Text>}
    {playback.ended && <View style={s.panel}><Text style={s.sectionTitle}>One more chapter?</Text><Text style={s.body}>{next ? 'Mara’s story continues.' : 'You’ve reached the end of the free opening chapters. More of Mara’s story is in production.'}</Text><Button label={next ? `Next: ${next.title}` : 'About upcoming chapters'} icon={next ? 'play' : 'sparkles-outline'} onPress={() => next ? router.replace({ pathname: '/watch/[episodeId]', params: { episodeId: next.id } }) : router.push('/membership')} /></View>}
    {!playback.ended && <Button tone="ghost" label="See all chapters" onPress={() => router.replace({ pathname: '/series/[id]', params: { id: series.id } })} />}
  </View>;
}
const p = StyleSheet.create({
  frame: { borderRadius: 22, overflow: 'hidden', backgroundColor: colors.surface, minHeight: 460 },
  scene: { padding: 24, paddingTop: 90, marginTop: -275, gap: 13, minHeight: 300 },
  sceneTitle: { color: colors.text, fontSize: 31, fontWeight: '700', letterSpacing: -1 }, setting: { color: '#CBC2DE', fontSize: 13, lineHeight: 20 },
  captionBox: { padding: 17, backgroundColor: '#111119E8', borderRadius: 14, borderLeftWidth: 2, borderColor: colors.accent }, caption: { color: colors.text, fontSize: 17, lineHeight: 27 },
  timeline: { height: 4, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' }, fill: { height: 4, backgroundColor: colors.accent },
});
