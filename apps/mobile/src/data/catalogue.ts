import type { BundledVideoId, Episode, Series } from '../types/content';
import videoManifest from './video-manifest.json';

const seriesId = 'tomorrow-has-my-voice';
function videoEpisode(number: 1 | 2 | 3, title: string, description: string): Episode {
  const assetId: BundledVideoId = `tomorrow-${number}`;
  return { id: assetId, seriesId, number, title, description, access: 'free', status: 'ready',
    durationSeconds: videoManifest[assetId].durationSeconds, video: { kind: 'bundled', assetId } };
}
const opening = [
  videoEpisode(1, 'Do Not Open', 'A message in Mara’s own voice predicts a knock at the door.'),
  videoEpisode(2, 'The Spare Key', 'The chain holds. A photograph reveals the first missing memory.'),
  videoEpisode(3, 'Room 6B', 'An abandoned workshop remembers Mara even when she does not.'),
];
const plannedTitles = ['The Price of Listening', 'The Unplayed Minute', 'Behind the Archive Wall', 'What Owen Knew', 'Her Voice, His Words', 'The First Memory', 'The Last Transmission', 'A Name She Cannot Keep', 'A Note for Tomorrow'];
const planned: Episode[] = plannedTitles.map((title, index) => ({
  id: `tomorrow-${index + 4}`, seriesId, number: index + 4, title,
  description: 'A new short video episode of Mara’s story. In production.',
  access: 'premium', status: 'planned', durationSeconds: 90,
}));
export const catalogue: Series[] = [
  {
    id: seriesId, title: 'Tomorrow Has My Voice', tagline: 'Every warning costs a memory.',
    synopsis: 'An audio editor receives a voicemail in her own voice, dated tomorrow. Each warning brings her closer to her missing brother — and erases a memory she needs to find him.',
    genre: 'Mystery', artwork: 'tomorrow', status: 'preview', themes: 'Suspense, memory loss and a missing family member.', episodes: [...opening, ...planned],
  },
  {
    id: 'letters-never-sent', title: 'Letters Never Sent', tagline: 'Some love stories arrive late.',
    synopsis: 'A woman moving into a new apartment finds a letter addressed to her — written by a stranger who moved out ten years ago. A romance told one letter at a time.',
    genre: 'Romance', artwork: 'letters', status: 'in-development', themes: 'Love, separation and second chances.', episodes: [],
  },
  {
    id: 'the-thirteenth-floor', title: 'The Thirteenth Floor', tagline: 'The lift should not stop here.',
    synopsis: 'A night receptionist finds a floor that does not appear on the building’s plans. Every room holds an unfinished conversation from her past.',
    genre: 'Thriller', artwork: 'floor', status: 'in-development', themes: 'Suspense and unsettling situations.', episodes: [],
  },
];
export const featuredSeries = catalogue[0];
