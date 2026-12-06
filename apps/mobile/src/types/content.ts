export type Genre = 'Mystery' | 'Romance' | 'Thriller';
export type ArtworkVariant = 'tomorrow' | 'letters' | 'floor';

export type BundledVideoId = 'tomorrow-1' | 'tomorrow-2' | 'tomorrow-3';
export type EpisodeVideo = { kind: 'bundled'; assetId: BundledVideoId } | { kind: 'remote'; url: string };

export interface Episode {
  id: string;
  seriesId: string;
  number: number;
  title: string;
  description: string;
  access: 'free' | 'premium';
  status: 'ready' | 'planned';
  durationSeconds: number;
  /** Released episodes have a complete audiovisual file, not a production script. */
  video?: EpisodeVideo;
}

export interface Series {
  id: string;
  title: string;
  tagline: string;
  synopsis: string;
  genre: Genre;
  artwork: ArtworkVariant;
  status: 'preview' | 'in-development';
  themes: string;
  episodes: Episode[];
}

export interface WatchProgress {
  episodeId: string;
  positionMs: number;
  completed: boolean;
  updatedAt: number;
}

export interface LibraryState {
  version: 2;
  savedIds: string[];
  progress: Record<string, WatchProgress>;
}
