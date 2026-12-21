import test from 'node:test';
import assert from 'node:assert/strict';
import { makeCommunityHandler } from '../server/platform/community.js';
import { seal } from '../server/platform/account.js';

const origin = 'https://sugarat.ai';
const env = { APP_ORIGIN: origin, SUGARAT_SESSION_SECRET: 'fixture-secret-only-abcdefghijklmnopqrstuvwxyz' };
const model = { id: 'm1', available: true, label: 'Model', settings: {} };
const type = { id: 25, capabilities: { llm: [{ provider_key: 'chat' }, { provider_key: 'other' }], realtime_voice: { provider_key: 'live' } },
  attribute_schema: { fields: [{ name: 'wake_word', required: true }, { name: 'language', options: ['en', 'zh'] },
    { name: 'volume', type: 'number', default: 42 }, { name: 'expression', options: [{ value: 'happy' }] }] } };
const skill = { skill_id: 'create', available: true, name: 'saycraft-pocketjs-v30', version: 3 };
async function fixture(withSkill = true) {
  let agent;
  const writes = [];
  const catalog = { slots: {
    llm: { providers: [{ provider_key: 'chat', models: [model] }, { provider_key: 'other', models: [{ ...model, id: 'm2' }] }] },
    realtime_voice: { providers: [{ provider_key: 'live', models: [{ ...model, id: 'live1', settings: {
      realtime_voice: { options: [{ id: 'soft', label: 'Soft' }, { id: 'bright', label: 'Bright' }] }
    } }, { ...model, id: 'live2' }] }] }
  }, skills: { live: { skills: withSkill ? [skill] : [] } } };
  const handle = makeCommunityHandler(async (url, init) => {
    const { origin, pathname } = new URL(url);
    assert.equal(origin, 'https://bot.sugarat.ai');
    assert.equal(init.headers['X-Token'], 'private');
    const reply = data => Response.json({ code: 0, data });
    if (init.method !== 'GET') {
      const body = init.body ? JSON.parse(init.body) : null;
      writes.push([pathname, body]);
      if (init.method === 'DELETE' && pathname === '/api/devices/33') {
        agent.devices = [];
        return reply(null);
      }
      if (pathname === '/api/devices/bind-by-code') {
        agent.devices = [{ id: 33, device_name: 'Badge', online_status: 'online', device_key: 'private' }];
        return reply({ device_key: 'private' });
      }
      agent = { ...agent, ...body, id: 7, prompt: 'private' };
      return reply(agent);
    }
    if (pathname === '/api/agent-types') return reply([type]);
    if (pathname === '/api/agents') return reply({ items: agent ? [agent] : [] });
    if (pathname === '/api/agents/7') return reply(agent);
    if (pathname === '/api/agents/types/25/capability-catalog') return reply(catalog);
    throw new Error('Unexpected operation');
  });
  const cookie = await seal(env, 'session', { origin, account: 'me', token: 'private' }, 60);
  const send = async (action, fields = {}, account = 'me') => {
    const response = await handle(new Request(origin + '/api/sugarat-community', { method: 'POST',
      headers: { Origin: origin, 'X-Sugarat-Account': account, Cookie: '__Host-sugarat_session=' + cookie },
      body: JSON.stringify({ method: 'POST', action: 'saycraft-' + action, ...fields }) }), env);
    const body = await response.json();
    assert.doesNotMatch(JSON.stringify(body), /private/);
    return { status: response.status, ...body };
  };
  return { send, writes };
}

test('pairing creates only on confirmation, selects creation skill, preserves leading zeros and reuses the agent', async () => {
  const { send, writes } = await fixture();
  const { data } = await send('view');
  assert.equal(writes.length, 0);
  const settings = { ...data.selected, provider: 'other', model: 'm2', language: 'zh' };
  const bind = { agentId: null, code: '012345', settings };
  assert.equal((await send('bind', bind)).status, 200);
  assert.deepEqual(writes[0][1].custom_attributes, { language: 'zh', volume: 42, expression: 'happy', wake_word: 'saycraft' });
  assert.deepEqual(writes[0][1].skills, [{ skill_id: 'create', version: 3 }]);
  assert.equal(writes[0][1].capabilities.realtime_voice.model, 'live1');
  assert.deepEqual(writes[1], ['/api/devices/bind-by-code', { code: '012345', agent_id: 7 }]);
  assert.equal((await send('bind', bind)).status, 409);
  const loaded = (await send('view')).data;
  assert.deepEqual(loaded.devices, [{ id: 33, name: 'Badge', online: true }]);
  assert.deepEqual(loaded.selected, settings);
  assert.equal((await send('save', { agentId: 7, settings: { ...settings, voice: 'bright' } })).status, 200);
  assert.equal(writes[2][1].prompt, 'private');
  assert.equal(writes[2][1].realtime_voice, 'bright');
  assert.equal((await send('bind', { ...bind, agentId: 7, settings: { ...settings, voice: 'bright' } })).status, 200);
  assert.equal(writes.length, 4);
});

test('rejects changed accounts, invalid catalog selections, missing skills and malformed codes before mutation', async () => {
  for (const enabled of [true, false]) {
    const { send, writes } = await fixture(enabled);
    const settings = (await send('view')).data.selected;
    const bind = { agentId: null, code: '000012', settings };
    assert.equal((await send('bind', bind, 'stale')).status, 409);
    assert.equal((await send('bind', { ...bind, code: '1234' })).status, 422);
    assert.equal((await send('bind', { ...bind, settings: { ...settings, model: 'unknown' } })).status, 422);
    if (!enabled) assert.equal((await send('bind', bind)).status, 422);
    assert.equal(writes.length, 0);
  }
});

test('unpair requires explicit confirmation and current membership, then removes only that badge', async () => {
  const { send, writes } = await fixture();
  const settings = (await send('view')).data.selected;
  await send('bind', { agentId: null, code: '012345', settings });
  const req = { agentId: 7, deviceId: 33, name: 'Badge', confirm: true };
  for (const invalid of [{ confirm: false }, { deviceId: 34 }, { name: 'Other' }, { agentId: 8 }]) {
    assert.ok((await send('unpair', { ...req, ...invalid })).status >= 400);
  }
  assert.equal(writes.length, 2);
  assert.equal((await send('unpair', req)).status, 200);
  assert.deepEqual(writes[2], ['/api/devices/33', null]);
  const view = (await send('view')).data;
  assert.deepEqual(view.devices, []);
  assert.equal(view.agentId, 7);
  assert.equal((await send('unpair', req)).status, 409);
});
