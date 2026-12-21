import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { latestMacDownload } from '../src/web/desktop-download.js';

const deployedManifest = JSON.parse(await readFile(new URL('../public/downloads/desktop.json', import.meta.url), 'utf8'));

test('resolves the deployed Apple Silicon manifest through one same-origin request', async t => {
  const fetched = t.mock.method(globalThis, 'fetch', async (url, { credentials, signal }) => {
    assert.equal(url, '/downloads/desktop.json');
    assert.equal(credentials, 'omit');
    assert.equal(signal.aborted, false);
    return Response.json(deployedManifest);
  });

  assert.deepEqual(await latestMacDownload(new AbortController().signal), {
    version: deployedManifest.version,
    url: deployedManifest.macArm64Url,
  });
  assert.equal(fetched.mock.callCount(), 1);
});

test('accepts installers published before the release repository moved', async t => {
  const { version, macArm64Url } = deployedManifest;
  const legacy = { version, macArm64Url: macArm64Url.replace('/deotamade/', '/suoyousheng-bot/') };
  assert.notEqual(legacy.macArm64Url, macArm64Url);
  t.mock.method(globalThis, 'fetch', async () => Response.json(legacy));

  assert.deepEqual(await latestMacDownload(new AbortController().signal), { version, url: legacy.macArm64Url });
});

test('distinguishes an explicitly empty manifest from an unavailable one', async t => {
  const responses = [Response.json(null), new Response(null, { status: 503 })];
  t.mock.method(globalThis, 'fetch', async () => responses.shift());
  const { signal } = new AbortController();

  assert.equal(await latestMacDownload(signal), null);
  await assert.rejects(latestMacDownload(signal), /lookup failed/);
});

test('rejects a different release version, architecture, or host', async t => {
  const { version, macArm64Url } = deployedManifest;
  const manifests = [
    { version: 'not-a-version', macArm64Url },
    { version: '1.0.0', macArm64Url },
    { version, macArm64Url: macArm64Url.replace('-mac-arm64.dmg', '-mac-x64.dmg') },
    { version, macArm64Url: macArm64Url.replace('github.com', 'example.com') },
    { version, macArm64Url: macArm64Url.replace('/deotamade/', '/someone-else/') },
    { version },
  ];
  t.mock.method(globalThis, 'fetch', async () => Response.json(manifests.shift()));
  const { signal } = new AbortController();

  while (manifests.length) await assert.rejects(latestMacDownload(signal), /Invalid desktop release manifest/);
});
