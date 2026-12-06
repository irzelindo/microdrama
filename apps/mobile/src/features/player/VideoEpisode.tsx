import { useEvent } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, StyleSheet, Text, View } from 'react-native';
import { Button, s } from '../../components/ui';
import { nextFreeEpisode } from '../../lib/catalogue';
import { useLibrary } from '../../lib/library';
import type { Episode } from '../../types/content';
import { colors } from '../../theme';
import { videoSource } from './videoSources';

export function VideoEpisode({ episode }: { episode: Episode }) {
  const { state, recordProgress } = useLibrary();
  const [startMs] = useState(() => state.progress[episode.id]?.completed ? 0 : state.progress[episode.id]?.positionMs ?? 0);
  const position = useRef(startMs);
  const restored = useRef(false);
  const finished = useRef(false);
  const lastSaved = useRef(-1);
  const [currentMs, setCurrentMs] = useState(startMs);
  const [completed, setCompleted] = useState(false);
  const [retryError, setRetryError] = useState(false);
  const [source] = useState(() => videoSource(episode));
  const player = useVideoPlayer(source, (instance) => { instance.timeUpdateEventInterval = 0.5; instance.loop = false; });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const next = nextFreeEpisode(episode);

  useEffect(() => {
    const save = () => { if (restored.current && position.current !== lastSaved.current) { lastSaved.current = position.current; recordProgress(episode.id, position.current); } };
    const restore = (status = player.status) => {
      // Web emits statusChange before updating player.status. Use the event value
      // and mark this first so a seek cannot trigger another initial restore.
      if (!restored.current && status === 'readyToPlay') {
        restored.current = true;
        if (startMs > 0) player.seekBy(startMs / 1000 - player.currentTime);
      }
    };
    restore();
    const statusEvent = player.addListener('statusChange', ({ status }) => restore(status));
    const time = player.addListener('timeUpdate', ({ currentTime }) => {
      if (!restored.current) return;
      if (finished.current && currentTime >= player.duration - 0.5) return;
      if (finished.current) { finished.current = false; setCompleted(false); }
      position.current = currentTime * 1000; setCurrentMs(position.current); save();
    });
    const playingEvent = player.addListener('playingChange', ({ isPlaying }) => { if (!isPlaying) save(); });
    const end = player.addListener('playToEnd', () => {
      finished.current = true; setCompleted(true);
      position.current = episode.durationSeconds * 1000; setCurrentMs(position.current); save();
    });
    const background = AppState.addEventListener('change', (appState) => { if (appState !== 'active') { player.pause(); save(); } });
    return () => { statusEvent.remove(); time.remove(); end.remove(); playingEvent.remove(); background.remove(); save(); };
  }, [player, episode.id, episode.durationSeconds, recordProgress, startMs]);

  const retry = () => { restored.current = false; setRetryError(false); void player.replaceAsync(source).catch(() => setRetryError(true)); };
  return <View style={{ gap: 16 }}>
    <View style={v.frame} testID="episode-video"><VideoView player={player} nativeControls contentFit="contain" style={v.video} />
      {(status === 'loading' || status === 'idle') && <View style={v.loading}><ActivityIndicator color={colors.accent} /><Text style={s.small}>Loading episode…</Text></View>}
    </View>
    {status === 'error' || retryError ? <View style={s.panel}><Text accessibilityRole="alert" style={[s.body, { color: colors.danger }]}>This episode could not be loaded. Check your connection and try again.</Text><Button label="Retry video" tone="secondary" onPress={retry} /></View> : <>
      <View accessible accessibilityRole="progressbar" accessibilityLabel="Episode progress" accessibilityValue={{ min: 0, max: episode.durationSeconds, now: Math.floor(currentMs / 1000) }} aria-valuemin={0} aria-valuemax={episode.durationSeconds} aria-valuenow={Math.floor(currentMs / 1000)} style={v.progress}><View style={[v.fill, { width: `${Math.min(100, currentMs / (episode.durationSeconds * 10))}%` }]} /></View>
      <Button label={completed ? 'Replay episode' : isPlaying ? 'Pause episode' : 'Play episode'} icon={isPlaying ? 'pause' : 'play'} disabled={status !== 'readyToPlay'} onPress={() => completed ? player.replay() : isPlaying ? player.pause() : player.play()} />
    </>}
    <Text style={[s.small, { textAlign: 'center' }]}>Original short video · English audio · English captions</Text>
    {completed && <View style={s.panel}><Text style={s.sectionTitle}>One more episode?</Text><Text style={s.body}>{next ? 'Mara’s story continues.' : 'More of Mara’s story is in production.'}</Text><Button label={next ? `Next: ${next.title}` : 'About upcoming episodes'} icon={next ? 'play' : 'sparkles-outline'} onPress={() => next ? router.replace({ pathname: '/watch/[episodeId]', params: { episodeId: next.id } }) : router.push('/membership')} /></View>}
  </View>;
}
const v = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 9 / 16, maxHeight: 660, backgroundColor: '#000000', borderRadius: 18, overflow: 'hidden' },
  video: { width: '100%', height: '100%' }, loading: { position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: '#0C0C10DD' },
  progress: { height: 4, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' }, fill: { height: 4, backgroundColor: colors.accent },
});
