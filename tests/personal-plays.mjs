import test from 'node:test';
import assert from 'node:assert/strict';
import { personalStatus, personalInventory } from '../src/web/personal-plays.js';

test('personal status uses the newest version while retaining unpublished and rejected versions', () => {
  assert.equal(personalStatus([]), 'draft');
  for (const [fields, status] of [[{}, 'private'], [{ review_status: 'pending' }, 'review'], [{ review_status: 'rejected' }, 'changes'], [{ review_status: 'approved' }, 'published'], [{ is_official: true }, 'published']]) {
    assert.equal(personalStatus([{ id: 1, review_status: 'approved' }, { id: 2, ...fields }]), status);
  }
});
test('personal inventory follows product and version pages and excludes versions owned by another account or play', async () => {
  const original = globalThis.fetch, requested = [];
  globalThis.fetch = async (url, init) => {
    const path = new URL(JSON.parse(init.body).path, 'https://fixture.test'); requested.push(path);
    const page = Number(path.searchParams.get('page'));
    let data;
    if (path.pathname.endsWith('/products')) data = { items: [{ id: page, name: `Play ${page}` }], total: 2, page, page_size: 1 };
    else {
      const id = Number(path.searchParams.get('product_id'));
      data = page === 1 ? { items: [{ id: 1, product_id: id, can_manage: true, review_status: 'approved' }], total: 4 }
        : { items: [{ id: 2, product_id: id, can_manage: true, review_status: 'pending' }, { id: 3, product_id: id, can_manage: false }, { id: 4, product_id: 99, can_manage: true }], total: 4 };
    }
    return Response.json({ data });
  };
  try {
    const plays = await personalInventory(new AbortController().signal);
    assert.equal(plays.length, 2); assert.deepEqual(plays.map(p => p.status), ['review', 'review']);
    assert.deepEqual(plays[0].versions.map(row => row.id), [2, 1]);
    assert.equal(requested.filter(path => path.pathname.endsWith('/products')).length, 2);
    assert.equal(requested.filter(path => path.pathname.endsWith('/list')).length, 4);
    assert.ok(requested.filter(path => path.pathname.endsWith('/products')).every(path => path.searchParams.get('scope') === 'mine'));
  } finally { globalThis.fetch = original; }
});
