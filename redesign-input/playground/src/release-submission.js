const endpoint = '/api/play/releases';
const editorFields = [
  'title', 'summary', 'content', 'category', 'tags', 'device', 'revision',
  'version', 'requirements', 'testing', 'releaseNotes', 'source', 'license'
];

export const statusLabels = {
  pending:'review', approved:'published', rejected:'changes', withdrawn:'withdrawn',
  processing:'processing', sending:'processing'
};

export function newReceipt() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const ownerToken = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  return {id:crypto.randomUUID(), ownerToken, state:'sending'};
}

// Only identifiers from this list reach the UI. API prose is never rendered.
const validationHints = new Map([
  ['Choose a still WebP cover up to 1024 pixels across.', ['cover','releaseCover']],
  ['Choose a file for cover.', ['cover','releaseCover']],
  ['The cover file is too large.', ['cover','releaseCover']],
  ['Choose a file for firmware.', ['firmware','firmwareRequired']],
  ['Choose a .bin, .uf2 or .zip firmware file.', ['firmware','firmwareError']],
  ['The firmware file is too large.', ['firmware','firmwareError']],
  ['This upload is too large.', ['firmware','releaseSize']],
  ['Use a complete HTTPS source link.', ['source','releaseSource']],
  ['Please confirm that you can share this release.', ['rights','rightsRequired']],
  ['Check the category, cover, device, version and license.', ['category','releaseOptions']]
]);

async function readResult(response, id) {
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const issue = result?.error;
    const validError = [400,413,422].includes(response.status) &&
      ['invalid_field','file_too_large','upload_too_large'].includes(issue?.code);
    const hint = validError ? validationHints.get(issue.message) : undefined;
    throw Object.assign(new Error('Request failed'), {status:response.status, hint});
  }
  if (result?.id !== id || !['pending','approved','rejected','withdrawn','processing'].includes(result.status)) {
    throw new Error('Unexpected submission response');
  }
  return result.status;
}

export async function checkReceipt(receipt) {
  const response = await fetch(endpoint + '/' + encodeURIComponent(receipt.id) + '/status', {
    method:'POST', credentials:'same-origin', cache:'no-store',
    headers:{'Content-Type':'application/json'}, body:JSON.stringify({ownerToken:receipt.ownerToken}),
    signal:AbortSignal.timeout(15000)
  });
  return readResult(response, receipt.id);
}

export async function submitRelease(play, file) {
  const form = new FormData();
  const metadata = Object.fromEntries(editorFields.map(key => [key, play[key] || '']));
  form.set('submissionId', play.release.id);
  form.set('ownerToken', play.release.ownerToken);
  form.set('coverKey', play.cover);
  form.set('metadata', JSON.stringify({...metadata, coverKey:play.cover, rights:true}));
  form.set('firmware', file, file.name);
  if (play.customCover) {
    const base64 = play.customCover.split(',')[1];
    const binary = Uint8Array.from(atob(base64), char => char.charCodeAt(0));
    form.set('cover', new Blob([binary], {type:'image/webp'}), 'cover.webp');
  }
  return readResult(await fetch(endpoint, {
    method:'POST', credentials:'same-origin', body:form, signal:AbortSignal.timeout(120000)
  }), play.release.id);
}

// Draft attachments are browser-local and are never embedded in exported JSON.
let database;
async function accessFile(id, action, file) {
  database ||= new Promise((resolve, reject) => {
    const open = indexedDB.open('sugarat-play-attachments', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('files');
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
  const db = await database;
  return new Promise((resolve, reject) => {
    const tx = db.transaction('files', action === 'get' ? 'readonly' : 'readwrite');
    const store = tx.objectStore('files');
    const result = action === 'put' ? store.put(file, id) : store[action](id);
    tx.oncomplete = () => resolve(result.result);
    tx.onabort = tx.onerror = () => reject(tx.error);
  });
}

export const saveAttachment = (id, file) => accessFile(id, 'put', file);
export const readAttachment = id => accessFile(id, 'get');
export const deleteAttachment = id => accessFile(id, 'delete');
