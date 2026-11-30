import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

async function launch(state) {
  const child = spawn(process.execPath, [fileURLToPath(new URL('../deploy/local-preview.mjs', import.meta.url))], {
    env: {...process.env, SUGARAT_STATE_DIR: state, SUGARAT_PORT: '0'},
    stdio: ['ignore','pipe','inherit']
  });
  const exited = once(child, 'exit');
  const startup = await Promise.race([once(child.stdout, 'data').then(([value]) => String(value)), exited.then(() => {throw new Error('Preview exited before listening.');})]);
  const origin = startup.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
  assert.ok(origin, 'Preview reports its bound address');
  return {origin, stop: async () => {child.kill(); await exited;}};
}

test('A local preview serves real pages and retains public projects across restarts', {timeout:15000}, async t => {
  const state = await mkdtemp(join(tmpdir(), 'sugar-at-site-'));
  let server = await launch(state);
  t.after(async () => {if (server) await server.stop(); await rm(state, {recursive:true, force:true});});
  const call = (path, data) => fetch(server.origin + path, data ? { method:'POST',
    headers:{Origin:server.origin, 'Content-Type':'application/json'}, body:JSON.stringify(data) } : undefined);
  assert.equal((await call('/')).status, 200);
  assert.equal((await call('/playground/community.html')).status, 200);
  assert.equal((await call('/assets/pink-button.webp')).headers.get('Content-Type'), 'image/webp');
  assert.equal((await call('/missing-asset.txt')).status, 404);
  assert.deepEqual(await (await call('/api/intake/status')).json(), {available:true});
  assert.deepEqual(await (await call('/api/intake/waitlist', {email:'example@example.test', consent:true})).json(), {received:true});
  const path = '/api/community/contributions';
  const token = 'ab'.repeat(32);
  const data = {submissionId:crypto.randomUUID(),ownerToken:token,consent:true,author:'Preview author', title:'Local sketch', description:'Testing persistence.', sourceUrl:'https://sourcehut.org/',license:'MIT'};
  const posted = await (await call(path, data)).json();
  assert.equal(posted.received, true);
  await server.stop();
  server = null;
  server = await launch(state);
  assert.equal((await (await call(path)).json()).entries[0].id, posted.id);
  assert.deepEqual(await (await call(path + '/' + posted.id + '/remove', {ownerToken:token})).json(), {removed:true});
  assert.deepEqual((await (await call(path)).json()).entries, []);
});
