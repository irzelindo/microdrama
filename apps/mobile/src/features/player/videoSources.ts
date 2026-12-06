import type { VideoSource } from 'expo-video';
import type { BundledVideoId, Episode } from '../../types/content';

const bundledVideos: Record<BundledVideoId, number> = {
  'tomorrow-1': require('../../../assets/videos/tomorrow-1.mp4'),
  'tomorrow-2': require('../../../assets/videos/tomorrow-2.mp4'),
  'tomorrow-3': require('../../../assets/videos/tomorrow-3.mp4'),
};
export function videoSource(episode: Episode): VideoSource {
  if (!episode.video) throw new Error('A released episode requires an audiovisual file');
  return episode.video.kind === 'bundled' ? bundledVideos[episode.video.assetId] : { uri: episode.video.url };
}
