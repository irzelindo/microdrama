import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalogue } from '../src/data/catalogue';
import { canPlayEpisode, clampPosition, continueWatching, emptyLibrary, findEpisode, findSeries, nextFreeEpisode, resumeEpisode, sanitiseLibrary, sceneAtPosition, searchSeries } from '../src/lib/catalogue';

test('search combines title, story text and genre; trims and ignores case', () => {
  assert.equal(searchSeries('  TOMORROW  ')[0].id, 'tomorrow-has-my-voice');
  assert.equal(searchSeries('letter', 'Romance').length, 1);
  assert.equal(searchSeries('letter', 'Thriller').length, 0);
  assert.equal(searchSeries('nothing matches this').length, 0);
});
test('only released free content is playable, including direct episode links', () => {
  assert.ok(canPlayEpisode(findEpisode('tomorrow-1')));
  assert.ok(canPlayEpisode(findEpisode('tomorrow-3')));
  assert.equal(canPlayEpisode(findEpisode('tomorrow-4')), false);
  assert.equal(canPlayEpisode(undefined), false);
  assert.equal(findSeries('not-a-series'), undefined);
  assert.equal(findEpisode('not-an-episode'), undefined);
});
test('next chapter never selects unreleased or premium content', () => {
  assert.equal(nextFreeEpisode(findEpisode('tomorrow-1')!)?.id, 'tomorrow-2');
  assert.equal(nextFreeEpisode(findEpisode('tomorrow-3')!), undefined);
});
test('timeline uses exact scene boundaries and clamps positions', () => {
  const episode = findEpisode('tomorrow-1')!;
  assert.equal(sceneAtPosition(episode, -100)?.index, 0);
  assert.equal(sceneAtPosition(episode, 13999)?.index, 0);
  assert.equal(sceneAtPosition(episode, 14000)?.index, 1);
  assert.equal(sceneAtPosition(episode, Infinity)?.index, 0);
  assert.equal(sceneAtPosition(episode, 999999)?.index, episode.scenes.length - 1);
  assert.equal(clampPosition(episode, NaN), 0);
  assert.equal(clampPosition(episode, -500), 0);
  assert.equal(clampPosition(episode, Infinity), 0);
});
test('disk state strips unknown IDs, duplicate saves, premium progress and impossible values', () => {
  const state = sanitiseLibrary({ version: 1, savedIds: ['tomorrow-has-my-voice', 'missing', 'tomorrow-has-my-voice', 12], progress: {
    'tomorrow-1': { positionMs: 999999, completed: false, updatedAt: 9000 },
    'tomorrow-2': { positionMs: -20, completed: true, updatedAt: -1 },
    'tomorrow-3': { positionMs: NaN },
    'tomorrow-4': { positionMs: 1000 },
    'unknown': { positionMs: 1000 },
  } }, 1000);
  assert.deepEqual(state.savedIds, ['tomorrow-has-my-voice']);
  assert.deepEqual(Object.keys(state.progress), ['tomorrow-1', 'tomorrow-2']);
  assert.equal(state.progress['tomorrow-1'].positionMs, 110000);
  assert.equal(state.progress['tomorrow-1'].completed, true);
  assert.equal(state.progress['tomorrow-1'].updatedAt, 1000);
  assert.equal(state.progress['tomorrow-2'].positionMs, 0);
  assert.equal(state.progress['tomorrow-2'].completed, false);
});
test('invalid disk roots and unknown versions return a clean library', () => {
  for (const input of [null, 1, 'text', [], { version: 2 }, { version: 1, savedIds: false, progress: null }]) assert.deepEqual(sanitiseLibrary(input), emptyLibrary());
});
test('resume prefers most recently started unfinished content; otherwise selects the next unwatched chapter', () => {
  const series = catalogue[0];
  assert.equal(resumeEpisode(series, {})?.number, 1);
  const state = sanitiseLibrary({ version: 1, progress: {
    'tomorrow-1': { positionMs: 110000, updatedAt: 50 },
    'tomorrow-2': { positionMs: 1000, updatedAt: 70 },
    'tomorrow-3': { positionMs: 1000, updatedAt: 60 },
  } }, 100);
  assert.equal(resumeEpisode(series, state.progress)?.number, 2);
  assert.deepEqual(continueWatching(state.progress).map((item) => item.episodeId), ['tomorrow-2', 'tomorrow-3']);
  assert.equal(resumeEpisode(catalogue[1], {}), undefined);
});
test('catalogue IDs are unique, all released chapters have coherent timelines and story references', () => {
  const ids = new Set<string>();
  for (const series of catalogue) for (const episode of series.episodes) {
    assert.equal(ids.has(episode.id), false); ids.add(episode.id);
    assert.equal(episode.seriesId, series.id);
    if (episode.status === 'ready') {
      assert.ok(episode.scenes.length > 0 || episode.videoUrl);
      assert.equal(episode.durationSeconds, episode.scenes.reduce((total, scene) => total + scene.durationSeconds, 0));
      for (const scene of episode.scenes) assert.ok(scene.durationSeconds > 0 && scene.text.length > 0);
    }
  }
});
