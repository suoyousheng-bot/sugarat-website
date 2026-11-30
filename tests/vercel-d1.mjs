import test from 'node:test';
import assert from 'node:assert/strict';
import { vercelD1 } from '../deploy/vercel-d1.mjs';

const settings = {
  CF_D1_ACCOUNT_ID: '12345678901234567890123456789012',
  CF_D1_DATABASE_ID: '12345678-1234-1234-1234-123456789012',
  CF_D1_API_TOKEN: 'test-only',
};

test('Vercel D1 binds values and returns database rows', async () => {
  const db = vercelD1(settings, async (url, request) => {
    assert.equal(new URL(url).origin, 'https://api.cloudflare.com');
    assert.equal(request.redirect, 'error');
    assert.deepEqual(JSON.parse(request.body), { sql: 'SELECT ? AS id', params: ['42'] });
    return Response.json({ success: true, result: [{ success: true, results: [{ id: 42 }] }] });
  });
  assert.deepEqual(await db.prepare('SELECT ? AS id').bind(42).first(), { id: 42 });
});

test('Vercel D1 does not treat errors as successful writes', async () => {
  assert.equal(vercelD1({}), null);
  const db = vercelD1(settings, async () => Response.json({ success: true, result: [{ success: false }] }));
  await assert.rejects(db.prepare('SELECT 1').bind().run(), /D1 query failed/);
});
