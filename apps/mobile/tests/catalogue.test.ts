import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalogue } from '../src/data/catalogue';
import { canPlayEpisode, clampPosition, continueWatching, emptyLibrary, findEpisode, findSeries, nextFreeEpisode, resumeEpisode, sanitiseLibrary, searchSeries } from '../src/lib/catalogue';
import videoManifest from '../src/data/video-manifest.json';
import type { Episode } from '../src/types/content';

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
test('video positions clamp to the released file duration', () => {
  const episode = findEpisode('tomorrow-1')!;
  assert.equal(clampPosition(episode, 999999), episode.durationSeconds * 1000);
  assert.equal(clampPosition(episode, 14000), 14000);
  assert.equal(clampPosition(episode, NaN), 0);
  assert.equal(clampPosition(episode, -500), 0);
  assert.equal(clampPosition(episode, Infinity), 0);
});
test('disk state strips unknown IDs, duplicate saves, premium progress and impossible values', () => {
  const state = sanitiseLibrary({ version: 2, savedIds: ['tomorrow-has-my-voice', 'missing', 'tomorrow-has-my-voice', 12], progress: {
    'tomorrow-1': { positionMs: 999999, completed: false, updatedAt: 9000 },
    'tomorrow-2': { positionMs: -20, completed: true, updatedAt: -1 },
    'tomorrow-3': { positionMs: NaN },
    'tomorrow-4': { positionMs: 1000 },
    'unknown': { positionMs: 1000 },
  } }, 1000);
  assert.deepEqual(state.savedIds, ['tomorrow-has-my-voice']);
  assert.deepEqual(Object.keys(state.progress), ['tomorrow-1', 'tomorrow-2']);
  assert.equal(state.progress['tomorrow-1'].positionMs, findEpisode('tomorrow-1')!.durationSeconds * 1000);
  assert.equal(state.progress['tomorrow-1'].completed, true);
  assert.equal(state.progress['tomorrow-1'].updatedAt, 1000);
  assert.equal(state.progress['tomorrow-2'].positionMs, 0);
  assert.equal(state.progress['tomorrow-2'].completed, false);
});
test('invalid disk roots and unknown versions return a clean library', () => {
  for (const input of [null, 1, 'text', [], { version: 3 }, { version: 2, savedIds: false, progress: null }]) assert.deepEqual(sanitiseLibrary(input), emptyLibrary());
});
test('resume prefers most recently started unfinished content; otherwise selects the next unwatched chapter', () => {
  const series = catalogue[0];
  assert.equal(resumeEpisode(series, {})?.number, 1);
  const state = sanitiseLibrary({ version: 2, progress: {
    'tomorrow-1': { positionMs: findEpisode('tomorrow-1')!.durationSeconds * 1000, updatedAt: 50 },
    'tomorrow-2': { positionMs: 1000, updatedAt: 70 },
    'tomorrow-3': { positionMs: 1000, updatedAt: 60 },
  } }, 100);
  assert.equal(resumeEpisode(series, state.progress)?.number, 2);
  assert.deepEqual(continueWatching(state.progress).map((item) => item.episodeId), ['tomorrow-2', 'tomorrow-3']);
  assert.equal(resumeEpisode(catalogue[1], {}), undefined);
});
test('catalogue IDs are unique and released episodes refer to verified audiovisual files', () => {
  const ids = new Set<string>();
  for (const series of catalogue) for (const episode of series.episodes) {
    assert.equal(ids.has(episode.id), false); ids.add(episode.id);
    assert.equal(episode.seriesId, series.id);
    if (episode.status === 'ready') {
      assert.ok(episode.video?.kind === 'bundled');
      const media = videoManifest[episode.video.assetId];
      assert.equal(episode.durationSeconds, media.durationSeconds);
      assert.equal(media.audioCodec, 'aac');
      assert.equal(media.videoCodec, 'h264');
      assert.equal(media.width / media.height, 9 / 16);
      assert.ok(media.bytes > 100000);
    }
  }
});

test('scripts and missing assets never substitute for a playable video', () => {
  const episode = findEpisode('tomorrow-1')!;
  assert.equal(canPlayEpisode({ ...episode, video: undefined }), false);
  assert.equal(canPlayEpisode({ ...episode, video: { kind: 'bundled', assetId: 'missing' } } as unknown as Episode), false);
  assert.equal(canPlayEpisode({ ...episode, video: { kind: 'remote', url: 'file:///private.mp4' } }), false);
  assert.equal(canPlayEpisode({ ...episode, video: { kind: 'remote', url: 'invalid' } }), false);
  assert.equal(canPlayEpisode({ ...episode, video: { kind: 'remote', url: 'https://media.example/episode.mp4' } }), true);
});

test('upgrading storyboard state preserves bookmarks and clears incompatible time offsets', () => {
  const state = sanitiseLibrary({ version: 1, savedIds: ['tomorrow-has-my-voice'], progress: { 'tomorrow-1': { positionMs: 25000 } } });
  assert.equal(state.version, 2);
  assert.deepEqual(state.savedIds, ['tomorrow-has-my-voice']);
  assert.deepEqual(state.progress, {});
});
