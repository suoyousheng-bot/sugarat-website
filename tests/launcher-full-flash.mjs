import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { loadStarterLayout, prepareFullFlash } from '../src/web/launcher-full-flash.js';
import { executeInstallPlan } from '../src/web/install-execution.js';

const firmware = new URL('../public/assets/firmware/', import.meta.url);
const starterName = (await readdir(firmware)).find(name => /^starter-[a-f0-9]{64}\.bin\.gz$/.test(name));
const compressed = await readFile(new URL(starterName, firmware));
const identity = { project: 'SDGOODS_LAUNCHER', version: '1.1.19' };
const release = { product: { id: 1 }, hardwareRevision: { id: 1 } };
const bytes = Uint8Array.of(0xe9, 2, 3, 4);

test('full flash erases once, preserves the three starter slots and checks even erased sectors', async t => {
  t.mock.method(globalThis, 'fetch', async path => {
    assert.equal(path, '/assets/firmware/' + starterName);
    return new Response(compressed);
  });
  const layout = await loadStarterLayout(new AbortController().signal);
  assert.deepEqual([0x310000, 0x500000, 0x670000].map(offset => layout[offset]), [0xe9, 0xe9, 0xe9]);
  assert.throws(() => prepareFullFlash({ layout, bytes, identity: { ...identity, project: 'other' }, release }), /incompatible/);
  const plan = prepareFullFlash({ layout, bytes, identity, release });
  const { images } = plan;
  assert.equal(images.find(file => file.offset === 0x10000).data[0], 0xe9);
  assert(images.every(file => file.offset % 4096 === 0 && file.data.length % 4096 === 0 && file.offset < 0x1000000));

  let writes = 0;
  const loader = {
    IS_STUB: false,
    chip: { readMac: async () => 'badge' },
    writeFlash: async options => {
      writes++;
      assert.equal(options.eraseAll, true);
      assert.equal(options.flashSize, 'keep');
      assert.deepEqual(options.fileArray.map(file => file.address), images.map(file => file.offset));
    },
    flashMd5sum: async (offset, count) => {
      assert.deepEqual([offset, count], [0, 0x2000000]);
      return 'bad digest';
    },
  };
  const job = { loader, plan, mac: 'badge' };
  await assert.rejects(() => executeInstallPlan(job), /prepare this badge for a full erase/);
  assert.equal(writes, 0);
  loader.IS_STUB = true;
  await assert.rejects(() => executeInstallPlan({ ...job, mac: 'different' }), /device changed/);
  assert.equal(writes, 0);
  await assert.rejects(() => executeInstallPlan(job), /read-back did not match/);
  assert.equal(writes, 1);
  loader.flashMd5sum = async () => plan.md5;
  await executeInstallPlan(job);
  assert.equal(writes, 2);
});

test('a changed starter download cannot become a flash plan', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response(compressed.subarray(0, -10)));
  await assert.rejects(() => loadStarterLayout(new AbortController().signal));
});
