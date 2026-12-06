import { catalogue } from '../data/catalogue';
import type { Episode, Genre, LibraryState, Series, WatchProgress } from '../types/content';

export const emptyLibrary = (): LibraryState => ({ version: 1, savedIds: [], progress: {} });
export function findSeries(id: string | undefined): Series | undefined {
  return catalogue.find((item) => item.id === id);
}
export function findEpisode(id: string | undefined): Episode | undefined {
  return catalogue.flatMap((item) => item.episodes).find((episode) => episode.id === id);
}
/** This preview never grants access based on a client-side subscription flag. */
export function canPlayEpisode(episode: Episode | undefined): episode is Episode {
  return !!episode && episode.access === 'free' && episode.status === 'ready' && (episode.scenes.length > 0 || !!episode.videoUrl);
}
export function searchSeries(query: string, genre: Genre | 'All' = 'All'): Series[] {
  const search = query.trim().toLocaleLowerCase('en');
  return catalogue.filter((item) => (genre === 'All' || item.genre === genre) && `${item.title} ${item.tagline} ${item.synopsis}`.toLocaleLowerCase('en').includes(search));
}
export function clampPosition(episode: Episode, positionMs: number): number {
  return Number.isFinite(positionMs) ? Math.min(Math.max(0, positionMs), episode.durationSeconds * 1000) : 0;
}
export function sceneAtPosition(episode: Episode, positionMs: number) {
  const position = clampPosition(episode, positionMs);
  let startMs = 0;
  for (let index = 0; index < episode.scenes.length; index++) {
    const scene = episode.scenes[index];
    const endMs = startMs + scene.durationSeconds * 1000;
    if (position < endMs || index === episode.scenes.length - 1) {
      return { scene, index, startMs, endMs, elapsedMs: position - startMs };
    }
    startMs = endMs;
  }
  return undefined;
}
export function nextFreeEpisode(episode: Episode): Episode | undefined {
  return findSeries(episode.seriesId)?.episodes.find((item) => item.number > episode.number && canPlayEpisode(item));
}
export function resumeEpisode(series: Series, progress: LibraryState['progress']): Episode | undefined {
  const unfinished = series.episodes.filter((item) => canPlayEpisode(item) && progress[item.id] && !progress[item.id].completed);
  if (unfinished.length) return unfinished.sort((a, b) => progress[b.id].updatedAt - progress[a.id].updatedAt)[0];
  return series.episodes.find((item) => canPlayEpisode(item) && !progress[item.id]?.completed) ?? series.episodes.find(canPlayEpisode);
}
export function continueWatching(progress: LibraryState['progress']): WatchProgress[] {
  return Object.values(progress).filter((item) => !item.completed && item.positionMs > 0 && canPlayEpisode(findEpisode(item.episodeId))).sort((a, b) => b.updatedAt - a.updatedAt);
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
/** Validate disk data as untrusted input; remove unknown content and impossible positions. */
export function sanitiseLibrary(value: unknown, now = Date.now()): LibraryState {
  const result = emptyLibrary();
  if (!record(value) || value.version !== 1) return result;
  if (Array.isArray(value.savedIds)) {
    result.savedIds = [...new Set(value.savedIds.filter((id): id is string => typeof id === 'string' && !!findSeries(id)))];
  }
  if (!record(value.progress)) return result;
  for (const [id, item] of Object.entries(value.progress)) {
    const episode = findEpisode(id);
    if (!canPlayEpisode(episode) || !record(item) || typeof item.positionMs !== 'number' || !Number.isFinite(item.positionMs)) continue;
    const positionMs = clampPosition(episode, item.positionMs);
    result.progress[id] = {
      episodeId: id, positionMs,
      completed: positionMs >= episode.durationSeconds * 1000,
      updatedAt: typeof item.updatedAt === 'number' && Number.isFinite(item.updatedAt) ? Math.max(0, Math.min(item.updatedAt, now)) : 0,
    };
  }
  return result;
}
