import test from 'node:test';
import assert from 'node:assert/strict';
import { rankPublishedPlays } from '../src/web/play-ranking.js';

const play = (id, count, fields = {}) => ({ id, downloadCount: count, latestVersion: { id: 100 + id, version: '1.0.0' }, ...fields });

test('download chart uses live counts, shared ranks for ties and no fabricated zero for missing data', () => {
  const rows = rankPublishedPlays([play(4, null), play(3, 0), play(2, 8), play(1, 8), play(5, 3)]);
  assert.deepEqual(rows.map(row => [row.play.id, row.count, row.rank]), [[1, 8, 1], [2, 8, 1], [5, 3, 3], [3, 0, null], [4, null, null]]);
});
test('unpublished, unlisted and duplicate plays cannot inflate the download chart', () => {
  const rows = rankPublishedPlays([play(1, 500, { latestVersion: null }), play(2, 500, { listed: false }), play(3, 4), play(3, 7), play('not-an-id', 1000)]);
  assert.deepEqual(rows.map(row => [row.play.id, row.count]), [[3, 7]]);
});
test('invalid download counts stay unknown instead of becoming a false ranking', () => {
  assert.deepEqual(rankPublishedPlays([play(1, -1), play(2, 2.5), play(3, '999')]).map(row => row.rank), [null, null, null]);
});
