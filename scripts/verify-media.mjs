import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const manifest = JSON.parse(readFileSync('apps/mobile/src/data/video-manifest.json', 'utf8'));
function boxes(data, start = 0, end = data.length) {
  const result = [];
  for (let offset = start; offset + 8 <= end;) {
    const size = data.readUInt32BE(offset);
    assert.ok(size >= 8 && offset + size <= end, 'Invalid MP4 box boundaries');
    result.push({ type: data.toString('ascii', offset + 4, offset + 8), start: offset + 8, end: offset + size });
    offset += size;
  }
  return result;
}
function child(data, parent, name) {
  const box = boxes(data, parent.start, parent.end).find((box) => box.type === name);
  assert.ok(box, `Missing MP4 ${name} box`); return box;
}
for (const [id, expected] of Object.entries(manifest)) {
  const data = readFileSync(resolve('apps/mobile/assets/videos', `${id}.mp4`));
  assert.equal(data.length, expected.bytes);
  assert.equal(createHash('sha256').update(data).digest('hex'), expected.sha256);
  const root = boxes(data);
  assert.ok(root.some((box) => box.type === 'ftyp'));
  const moov = root.find((box) => box.type === 'moov');
  assert.ok(moov);
  const tracks = boxes(data, moov.start, moov.end).filter((box) => box.type === 'trak').map((track) => {
    const mdia = child(data, track, 'mdia');
    const handler = child(data, mdia, 'hdlr');
    const stsd = child(data, child(data, child(data, mdia, 'minf'), 'stbl'), 'stsd');
    return { type: data.toString('ascii', handler.start + 8, handler.start + 12), codec: data.toString('ascii', stsd.start + 12, stsd.start + 16) };
  });
  assert.ok(tracks.some((track) => track.type === 'vide' && track.codec === 'avc1'), `${id} needs H.264 video`);
  assert.ok(tracks.some((track) => track.type === 'soun' && track.codec === 'mp4a'), `${id} needs AAC audio`);
  console.log(`${id}: verified H.264 picture, AAC sound and asset checksum`);
}
