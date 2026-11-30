import { fail, first, formText, hex, json, publicWriteLimit, readBody, requireSameOrigin, rows, str } from './public-http.js';

const licenses = new Set(['MIT','Apache-2.0','GPL-3.0-only','BSD-3-Clause','CC0-1.0','CC-BY-4.0','CERN-OHL-S-2.0','MPL-2.0']);
const pageSize = 12;
const publicColumns = 'id, author, title, description, source_url AS sourceUrl, license, published_at AS publishedAt';

function database(env) {
  if (!env.DB) fail(503, 'projects_unavailable', 'Community projects are temporarily unavailable.');
  return env.DB;
}
function sourceUrl(raw) {
  const text = formText(raw, 2048, true);
  let url;
  try { url = new URL(text); } catch { /* Report a single field error below. */ }
  if (!url || url.protocol !== 'https:' || url.username || url.password || url.port ||
      !/^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,63}$/i.test(url.hostname) ||
      /\.(?:localhost|local|internal)$/i.test(url.hostname)) {
    fail(400, 'invalid_source', 'Enter a public HTTPS link to the project source.');
  }
  return url.href;
}
async function ownerHash(value) {
  if (!/^[0-9a-f]{64}$/.test(str(value))) fail(400, 'invalid_control', 'A valid project removal key is required.');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('Sugar At project removal key\n' + value));
  return hex(digest);
}
function parseCursor(text) {
  if (!text) return null;
  try {
    if (!/^[A-Za-z0-9_-]{1,96}$/.test(text)) throw new Error();
    const raw = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    const match = /^(\d{1,13}):([a-f0-9-]{36})$/.exec(raw);
    if (match) return [Number(match[1]), match[2]];
  } catch { /* All malformed cursors have the same response. */ }
  fail(400, 'invalid_cursor', 'Refresh the list to load more projects.');
}
export async function listProjects(request, env) {
  const db = database(env);
  const cursor = parseCursor(new URL(request.url).searchParams.get('cursor'));
  const where = cursor ? 'AND (published_at, id) < (?, ?)' : '';
  const records = await rows(db, `SELECT ${publicColumns} FROM sugarat_projects WHERE removed_at IS NULL ${where}
    ORDER BY published_at DESC, id DESC LIMIT ?`, [...(cursor || []), pageSize + 1]);
  const hasMore = records.length > pageSize;
  const entries = records.slice(0, pageSize);
  const last = entries.at(-1);
  const nextCursor = hasMore ? btoa(last.publishedAt + ':' + last.id).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_') : null;
  return json({ available: true, entries: entries.map(({publishedAt, ...data}) => ({...data, createdAt: new Date(publishedAt).toISOString()})), nextCursor });
}
export async function publishProject(request, env) {
  requireSameOrigin(request);
  const db = database(env);
  const body = await readBody(request, 16000);
  if (body.consent !== true) fail(400, 'consent_required', 'Confirm that you want these details to be public.');
  if (!licenses.has(body.license)) fail(400, 'invalid_license', 'Choose a supported project license.');
  if (!/^[a-zA-Z0-9-]{16,64}$/.test(str(body.submissionId))) fail(400, 'invalid_submission', 'A valid submission identifier is required.');
  const author = formText(body.author, 70, true);
  const title = formText(body.title, 100, true);
  const description = formText(body.description, 1500, true);
  const url = sourceUrl(body.sourceUrl);
  const owner = await ownerHash(body.ownerToken);
  await publicWriteLimit(request, env, 'project:publish', 15);
  const inserted = await first(db, `INSERT INTO sugarat_projects
    (id, submission_id, owner_hash, author, title, description, source_url, license, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(submission_id) DO NOTHING RETURNING id`,
    [crypto.randomUUID(), body.submissionId, owner, author, title, description, url, body.license, Date.now()]);
  const entry = inserted || await first(db, `SELECT id FROM sugarat_projects WHERE submission_id=? AND owner_hash=? AND removed_at IS NULL
    AND author=? AND title=? AND description=? AND source_url=? AND license=?`,
    [body.submissionId, owner, author, title, description, url, body.license]);
  if (!entry) fail(409, 'changed_submission', 'Start a new submission for the revised project.');
  return json({ received: true, id: entry.id });
}
export async function removeProject(request, env, id) {
  requireSameOrigin(request);
  const db = database(env);
  const body = await readBody(request, 700);
  const owner = await ownerHash(body.ownerToken);
  await publicWriteLimit(request, env, 'project:remove', 40);
  // Keep only a private tombstone so a delayed publish retry cannot restore removed text.
  const record = await first(db, `UPDATE sugarat_projects SET removed_at=coalesce(removed_at, ?),
    author='', title='', description='', source_url='', license='' WHERE id=? AND owner_hash=? RETURNING id`, [Date.now(), id, owner]);
  if (!record) fail(404, 'project_not_found', 'This project and removal key could not be matched.');
  return json({ removed: true });
}
