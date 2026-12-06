import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { canPlayEpisode, clampPosition, emptyLibrary, findEpisode, findSeries, sanitiseLibrary } from './catalogue';
import type { LibraryState } from '../types/content';

// Retain the existing key; sanitiseLibrary migrates the schema and keeps bookmarks.
const STORAGE_KEY = 'microdrama.library.v1';
let pendingSave = Promise.resolve();
function saveInOrder(state: LibraryState) {
  pendingSave = pendingSave.catch(() => undefined).then(() => AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)));
  return pendingSave;
}
interface LibraryContextValue {
  state: LibraryState;
  hydrated: boolean;
  storageIssue: string | null;
  toggleSaved: (seriesId: string) => void;
  recordProgress: (episodeId: string, positionMs: number) => void;
  clearHistory: () => void;
}
const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<LibraryState>(emptyLibrary);
  const [hydrated, setHydrated] = useState(false);
  const [storageIssue, setStorageIssue] = useState<string | null>(null);
  const skipInitialSave = useRef(true);
  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (!active) return;
      if (raw) setState(sanitiseLibrary(JSON.parse(raw)));
    }).catch(() => {
      if (active) setStorageIssue('Your saved stories could not be loaded. You can still explore.');
    }).finally(() => { if (active) setHydrated(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (skipInitialSave.current) { skipInitialSave.current = false; return; }
    let active = true;
    void saveInOrder(state).then(() => { if (active) setStorageIssue(null); }).catch(() => {
      if (active) setStorageIssue('Changes could not be saved on this device.');
    });
    return () => { active = false; };
  }, [state, hydrated]);

  const toggleSaved = useCallback((seriesId: string) => {
    if (!findSeries(seriesId)) return;
    setState((current) => ({ ...current, savedIds: current.savedIds.includes(seriesId) ? current.savedIds.filter((id) => id !== seriesId) : [...current.savedIds, seriesId] }));
  }, []);
  const recordProgress = useCallback((episodeId: string, positionMs: number) => {
    const episode = findEpisode(episodeId);
    if (!canPlayEpisode(episode)) return;
    const position = clampPosition(episode, positionMs);
    setState((current) => ({ ...current, progress: { ...current.progress, [episodeId]: { episodeId, positionMs: position, completed: position >= episode.durationSeconds * 1000, updatedAt: Date.now() } } }));
  }, []);
  const clearHistory = useCallback(() => setState((current) => ({ ...current, progress: {} })), []);
  return <LibraryContext.Provider value={{ state, hydrated, storageIssue, toggleSaved, recordProgress, clearHistory }}>{children}</LibraryContext.Provider>;
}
export function useLibrary() {
  const context = useContext(LibraryContext);
  if (!context) throw new Error('useLibrary must be used within LibraryProvider');
  return context;
}
