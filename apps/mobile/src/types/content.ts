export type Genre = 'Mystery' | 'Romance' | 'Thriller';
export type ArtworkVariant = 'tomorrow' | 'letters' | 'floor';

export interface Scene {
  id: string;
  title: string;
  setting: string;
  text: string;
  durationSeconds: number;
}

export interface Episode {
  id: string;
  seriesId: string;
  number: number;
  title: string;
  description: string;
  access: 'free' | 'premium';
  status: 'ready' | 'planned';
  durationSeconds: number;
  scenes: Scene[];
  /** Add only licensed, published media. Premium URLs must come from an authorised server. */
  videoUrl?: string;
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
  version: 1;
  savedIds: string[];
  progress: Record<string, WatchProgress>;
}
