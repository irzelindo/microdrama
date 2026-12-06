import * as Speech from 'expo-speech';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { clampPosition, sceneAtPosition } from '../../lib/catalogue';
import type { Episode } from '../../types/content';

export function useStoryboard(episode: Episode, initialPositionMs: number) {
  const [positionMs, setPositionMs] = useState(() => initialPositionMs >= episode.durationSeconds * 1000 ? 0 : clampPosition(episode, initialPositionMs));
  const [playing, setPlaying] = useState(false);
  const [narration, setNarration] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const current = sceneAtPosition(episode, positionMs)!;
  const ended = positionMs >= episode.durationSeconds * 1000;
  const seek = useCallback((position: number) => setPositionMs(clampPosition(episode, position)), [episode]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => { if (state !== 'active') setPlaying(false); });
    return () => { subscription.remove(); void Speech.stop().catch(() => undefined); };
  }, []);
  useEffect(() => {
    if (!playing || ended) return;
    const timer = setInterval(() => setPositionMs((position) => {
      // With narration enabled, its onDone callback advances the scene, avoiding clipped speech.
      const ceiling = narration ? current.endMs - 1 : episode.durationSeconds * 1000;
      return Math.min(position + 250, ceiling);
    }), 250);
    return () => clearInterval(timer);
  }, [playing, ended, narration, current.endMs, episode.durationSeconds]);
  useEffect(() => {
    if (!playing || !narration || ended) return;
    let active = true;
    void Speech.stop().then(() => {
      if (!active) return;
      Speech.speak(current.scene.text, {
        language: 'en-US', rate: 0.9,
        onDone: () => { if (active) seek(current.endMs); },
        onError: () => { if (active) { setSpeechError('Device narration is unavailable. You can continue with captions.'); setNarration(false); } },
      });
    }).catch(() => { if (active) { setSpeechError('Device narration is unavailable. You can continue with captions.'); setNarration(false); } });
    return () => { active = false; void Speech.stop().catch(() => undefined); };
  }, [playing, narration, ended, current.scene.id, current.scene.text, current.endMs, seek]);

  const togglePlayback = () => {
    if (playing && !ended) { setPlaying(false); return; }
    if (ended) seek(0);
    else if (narration) seek(current.startMs); // Android TTS restarts a scene on resume.
    setPlaying(true);
  };
  const toggleNarration = () => {
    setSpeechError(null);
    if (!narration && playing) seek(current.startMs);
    setNarration((value) => !value);
  };
  return { positionMs, playing: playing && !ended, narration, speechError, current, ended, seek, togglePlayback, toggleNarration };
}
