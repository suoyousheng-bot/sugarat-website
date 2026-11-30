import { drawPlayCover } from './play-covers.js';
import { screenPrints, frameUrl } from './screen-prints.js';

const el = id => document.getElementById(id);
const base = '/api/play/review';
const allowedOrigin = location.protocol === 'https:' ||
  location.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const display = {approve:'Approve', reject:'Reject', unpublish:'Withdraw'};
let token = '', session = 0, requestNumber = 0, cursor = null, nextCursor = null, history = [];
let selection = 0, coverObject = '', selectedId = '';

function message(text) { el('message').textContent = text; }
function clearSelection() {
  selection++;
  selectedId = '';
  if (coverObject) URL.revokeObjectURL(coverObject);
  coverObject = '';
  el('details').hidden = true;
  el('cover').removeAttribute('src');
  el('cover').hidden = true;
  el('sample').hidden = true;
  el('actions').replaceChildren();
  el('facts').replaceChildren();
  for (const id of ['title', 'summary', 'content']) el(id).textContent = '';
}

function lock(text = '') {
  session++;
  requestNumber++;
  token = '';
  el('token').value = '';
  el('access').hidden = false;
  el('access').querySelector('button').disabled = !allowedOrigin;
  el('desk').hidden = el('lock').hidden = true;
  el('entries').replaceChildren();
  el('paging').hidden = true;
  el('queue').value = 'pending';
  cursor = nextCursor = null;
  history = [];
  clearSelection();
  message(text);
}

async function api(path, options = {}) {
  if (!allowedOrigin || !token) throw new Error('Unlock the review queue to continue.');
  const generation = session;
  const response = await fetch(base + path, {
    ...options, credentials:'omit', mode:'same-origin', redirect:'error', cache:'no-store',
    headers:{...options.headers, Authorization:'Bearer ' + token}
  });
  if (session !== generation) throw new Error('Review session changed.');
  if ([401,403].includes(response.status)) {
    lock('Access denied. Check your reviewer token.');
    throw new Error('Access denied.');
  }
  if (!response.ok) {
    if (response.status === 409) throw new Error('This release has changed. Refresh the queue.');
    if (response.status === 503) throw new Error('Review service unavailable. Check the deployment settings.');
    throw new Error('Request failed (' + response.status + '). Try refreshing the queue.');
  }
  return response;
}

function button(label, action, primary = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  if (primary) button.className = 'primary';
  button.addEventListener('click', action);
  return button;
}

function addFact(label, value) {
  if (value == null || value === '') return;
  const div = document.createElement('div');
  const name = document.createElement('dt');
  const field = document.createElement('dd');
  name.textContent = label;
  field.textContent = value;
  div.append(name, field);
  el('facts').append(div);
}

async function showRelease(entry, row) {
  clearSelection();
  const generation = selection;
  const path = '/' + encodeURIComponent(entry.id);
  selectedId = entry.id;
  for (const item of el('entries').children) item.removeAttribute('aria-current');
  row.setAttribute('aria-current','true');
  el('title').textContent = entry.title;
  el('summary').textContent = entry.summary;
  el('content').textContent = entry.content;
  for (const [field, label] of Object.entries({
    author:'Creator', category:'Category', tags:'Tags', device:'Device', revision:'Revision',
    version:'Version', license:'License', requirements:'Requirements', testing:'Tested on',
    releaseNotes:'Release notes', source:'Source', firmwareName:'File'
  })) addFact(label, entry[field]);
  addFact('File size', String(entry.firmwareBytes) + ' bytes');
  const actions = el('actions');
  if (entry.firmwareUrl) actions.append(button('Download firmware', async event => {
    const control = event.currentTarget;
    control.disabled = true;
    try {
      const file = await (await api(path + '/firmware')).blob();
      if (selection !== generation) return;
      const download = document.createElement('a');
      const url = URL.createObjectURL(new Blob([file],{type:'application/octet-stream'}));
      download.href = url;
      download.download = entry.firmwareName || 'firmware.bin';
      document.body.append(download);
      download.click();
      download.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (error) { if (selection === generation) message(error.message); }
    finally { control.disabled = false; }
  }));
  const available = entry.status === 'pending' ? ['approve','reject'] : entry.status === 'approved' ? ['unpublish'] : [];
  for (const action of available) actions.append(button(display[action], async () => {
    if (!window.confirm(display[action] + ' “' + entry.title + '”?')) return;
    for (const control of actions.children) control.disabled = true;
    try {
      await api(path, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action})});
      if (generation !== selection) return;
      await load('', true);
    } catch (error) {
      if (generation !== selection) return;
      for (const control of actions.children) control.disabled = false;
      message(error.message);
    }
  }, action === 'approve'));
  el('details').hidden = false;
  if (entry.coverUrl) {
    try {
      const image = await (await api(path + '/cover')).blob();
      if (generation !== selection) return;
      coverObject = URL.createObjectURL(image);
      el('cover').src = coverObject;
      el('cover').hidden = false;
    } catch (error) { if (generation === selection) message('Cover unavailable. ' + error.message); }
  } else if (screenPrints.has(entry.coverKey)) {
    el('cover').src = frameUrl(entry.coverKey, 0);
    el('cover').hidden = false;
  } else if (entry.coverKey) {
    drawPlayCover(el('sample'), entry.coverKey, true);
    el('sample').hidden = false;
  }
}

async function load(targetCursor = '', reset = false, direction = '') {
  const request = ++requestNumber;
  const oldSelection = selectedId;
  const query = new URLSearchParams({status:el('queue').value, limit:'12'});
  if (targetCursor) query.set('cursor', targetCursor);
  message('Loading…');
  const unlocking = el('desk').hidden;
  const list = el('entries');
  clearSelection();
  list.replaceChildren();
  el('paging').hidden = true;
  try {
    const data = await (await api('?' + query)).json();
    if (request !== requestNumber) return;
    if (reset) history = [];
    if (direction === 'next') history.push(cursor);
    if (direction === 'previous') history.pop();
    cursor = targetCursor;
    nextCursor = data.nextCursor;
    el('access').hidden = true;
    el('desk').hidden = el('lock').hidden = false;
    el('paging').hidden = !(nextCursor || history.length);
    el('previous').disabled = !history.length;
    el('next').disabled = !nextCursor;
    message(data.entries.length ? '' : 'No releases in this queue.');
    let first, preserve;
    for (const entry of data.entries) {
      const row = button(entry.title, () => { message(''); showRelease(entry, row); });
      const sub = document.createElement('small');
      sub.textContent = [entry.author, entry.version].filter(Boolean).join(' · ');
      row.append(sub);
      list.append(row);
      first ??= row;
      if (entry.id === oldSelection) preserve = row;
    }
    (preserve || first)?.click();
  } catch (error) {
    if (request !== requestNumber) return;
    if (unlocking) lock(error.message);
    else message(error.message);
  }
}

el('access').onsubmit = event => {
  event.preventDefault();
  if (!allowedOrigin) return;
  token = el('token').value.trim();
  el('token').value = '';
  el('access').querySelector('button').disabled = true;
  session++;
  load('',true);
};
el('queue').onchange = () => load('',true);
el('refresh').onclick = () => load('',true);
el('previous').onclick = () => load(history.at(-1),false,'previous');
el('next').onclick = () => load(nextCursor,false,'next');
el('lock').onclick = () => { lock(); el('token').focus(); };
window.addEventListener('pagehide', () => lock());
lock(allowedOrigin ? '' : 'Open this page over HTTPS to review releases.');
