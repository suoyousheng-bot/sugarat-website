import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { catalog } from '../public/playground/src/play-catalog.js';
import { coverMarkup } from '../public/playground/src/play-covers.js';
import { frameUrl, screenPrints } from '../public/playground/src/screen-prints.js';
import { screenNote } from '../public/playground/src/screen-notes.js';

test('every catalogue entry, including the load-more rows, has its own illustrated sequence', async () => {
  const covers = catalog.map(play => play.cover);
  assert.equal(new Set(covers).size, catalog.length, 'Catalogue covers must be unique');
  assert.deepEqual(new Set(screenPrints.keys()), new Set(covers));
  const art = new Set();
  for (const play of catalog) {
    const {count, en} = screenPrints.get(play.cover);
    assert.ok(count >= 2 && en, play.id);
    assert.ok(screenNote(play.id), play.id);
    assert.ok(coverMarkup(play.cover).includes(frameUrl(play.cover, 0)), play.id);
    for (let i = 0; i < count; i++) {
      const url = frameUrl(play.cover, i);
      const bytes = await readFile(new URL('../public' + url, import.meta.url));
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', url);
      const hash = createHash('sha256').update(bytes).digest('hex');
      assert.ok(!art.has(hash), 'Duplicate screen artwork at ' + url);
      art.add(hash);
    }
  }
});
