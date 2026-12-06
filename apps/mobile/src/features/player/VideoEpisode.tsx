import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import { useLibrary } from '../../lib/library';
import type { Episode } from '../../types/content';
import { colors } from '../../theme';
import { s } from '../../components/ui';

/** Production media path. No third-party demo film is passed off as an original episode. */
export function VideoEpisode({ episode }: { episode: Episode }) {
  const { state, recordProgress } = useLibrary();
  const [startMs] = useState(() => state.progress[episode.id]?.completed ? 0 : state.progress[episode.id]?.positionMs ?? 0);
  const position = useRef(startMs);
  const restored = useRef(false);
  const [failed, setFailed] = useState(false);
  const player = useVideoPlayer(episode.videoUrl!, (instance) => { instance.timeUpdateEventInterval = 1; instance.loop = false; });
  useEffect(() => {
    const restore = () => {
      if (!restored.current && player.status === 'readyToPlay') { player.seekBy(startMs / 1000 - player.currentTime); restored.current = true; }
    };
    restore();
    const status = player.addListener('statusChange', ({ status }) => { setFailed(status === 'error'); restore(); });
    const time = player.addListener('timeUpdate', ({ currentTime }) => { position.current = currentTime * 1000; recordProgress(episode.id, position.current); });
    const end = player.addListener('playToEnd', () => { position.current = episode.durationSeconds * 1000; recordProgress(episode.id, position.current); });
    const background = AppState.addEventListener('change', (appState) => { if (appState !== 'active') player.pause(); });
    return () => { status.remove(); time.remove(); end.remove(); background.remove(); recordProgress(episode.id, position.current); };
  }, [player, episode.id, episode.durationSeconds, recordProgress, startMs]);
  return <View style={{ gap: 14 }}>{failed ? <Text accessibilityRole="alert" style={[s.body, { color: colors.danger }]}>This chapter could not be loaded. Check your connection and reopen it to try again.</Text> : null}<VideoView player={player} nativeControls contentFit="contain" style={v.video} /></View>;
}
const v = StyleSheet.create({ video: { width: '100%', aspectRatio: 9 / 16, backgroundColor: '#000000', borderRadius: 18, maxHeight: 660 } });
