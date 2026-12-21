import { say, setupLanguage, tr } from './language.mjs';
import { setupDrawers } from './drawers.mjs';
import { setupPhone } from './phone.mjs';
import { FirmwareSpeaker } from './speaker.mjs';
import { FirmwareMicrophone } from './microphone.mjs';
import { DeviceScene } from './runtime/device-scene.ts';
import { accessPointSpec, clearWifi, savedWifi, saveWifi, sharedNvs, wifiSettings } from './wifi.mjs';
import { defaultFirmware, cachedFirmware, cachedImage, cacheFirmware } from './firmware-library.mjs';
import { applicationIdentity, sha } from '../../src/web/firmware-validation.js';
import { detail, getPackage, copyPrompt, handoff } from '../../src/web/community-client.js';
import { latestMacDownload } from '../../src/web/desktop-download.js';
import { isLauncherPlay } from '../../src/web/firmware-kind.js';

const get = (id) => document.getElementById(id);
const badge = get('badge');
const phone = setupPhone(get, () => worker);
const log = get('log');
const state = get('state');
const firmwareList = get('firmware-list');
const notice = get('firmware-notice');
const firmwareEntries = new Map([[defaultFirmware.id, defaultFirmware]]);
const sessionImages = new Map();
const frameCounter = get('frames');
const restart = get('restart');
const stop = get('stop');
const speaker = new FirmwareSpeaker(get('sound'), get('sound-level'));
const sideKey = get('side-key');
const angle = get('angle');
const zoom = get('zoom');
const cameraLock = get('camera-lock');
let locked = false;
let tapRelease;
let pendingRelease;
let guestSpeed = .25;
const touchHint = get('touch-hint');
const motion = get('motion');
const tiltPad = get('tilt-pad');
const tiltThumb = get('tilt-thumb');
const tiltVector = get('tilt-vector');
const tilt = { roll: 0, pitch: 0 };
let tiltPointer;
const playHint = get('play-hint');
const ssidField = get('wifi-ssid');
const passwordField = get('wifi-password');
const internetField = get('wifi-internet');
const wifiStatus = get('wifi-status');
const wifiRelayStatus = get('wifi-relay-status');
const wifiScan = get('wifi-scan');
const wifiShare = get('wifi-share');
const defaultHint = playHint.textContent.trim();
setupLanguage(get('language'));
say(frameCounter, '{0} 帧', 0);
say(state, '等待固件');
const heldArrows = new Set();
const arrowKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
const surface = document.createElement('canvas');
const displaySize = 360;
surface.width = surface.height = displaySize;
const context = surface.getContext('2d');
const pixels = context.createImageData(displaySize, displaySize);
const pixelWords = new Uint32Array(pixels.data.buffer);
const idle = document.createElement('canvas');
idle.width = idle.height = displaySize;
// ImageData takes RGBA bytes. The lookup converts every possible RGB565 word once.
const paletteBytes = new Uint8Array(0x10000 * 4);
const palette = new Uint32Array(paletteBytes.buffer);
for (let color = 0; color < palette.length; color++) {
  const r = color >> 11;
  const g = (color >> 5) & 63;
  const b = color & 31;
  const i = color * 4;
  paletteBytes[i] = (r << 3) | (r >> 2);
  paletteBytes[i + 1] = (g << 2) | (g >> 4);
  paletteBytes[i + 2] = (b << 3) | (b >> 2);
  paletteBytes[i + 3] = 255;
}
let scene;
let worker;
const microphone = new FirmwareMicrophone(get('mic'), get('mic-level'), get('mic-status'), (data) => {
  worker?.postMessage({ op: 'mic', data }, data ? [data] : []);
});
let active;
let requestId = 0;
let renderedFrames = 0;
let running = false;
let noFrameTimer;
let gesture;
let keyHeld = false;
let keyPressedAt;
let keyRelease;
let poweredDown = false;
let runtimePromise;
let pendingFrame;
let paintRequest = 0;
let idleMode = 'empty';
let readingFirmware = false;
let fileOver = false;
let fileDropTimer;
const inputs = [
  { kind: 0, path: 'esp32s3_rev0_rom.elf' },
  { kind: 1, path: 'bootloader.bin' },
  { kind: 2, path: 'partitions.bin' },
  { at: 0xff1000, path: 'otadata.bin' },
];

function status(message, error = false, ...values) {
  say(state, message, ...values);
  state.toggleAttribute('data-error', error);
}

function appendLog(message) {
  const follow = log.scrollHeight - log.scrollTop - log.clientHeight < 24;
  const plain = message.replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '');
  log.textContent = (log.textContent + plain).slice(-50000);
  if (follow) log.scrollTop = log.scrollHeight;
}

function endRun() {
  phone.setRunning(false);
  readingFirmware = false;
  clearTimeout(noFrameTimer);
  speaker.reset();
  microphone.setAvailable(false);
  gesture = undefined;
  clearTimeout(tapRelease);
  pendingRelease = undefined;
  badge.removeAttribute('data-dragging');
  touchHint.hidden = true;
  pendingFrame = undefined;
  cancelAnimationFrame(paintRequest);
  paintRequest = 0;
  guestSpeed = .25;
  keyHeld = false;
  poweredDown = false;
  clearTimeout(keyRelease);
  scene?.keyPressed(false);
  running = false;
  motion.disabled = true;
  tiltPointer = undefined;
  tiltPad.removeAttribute('data-dragging');
  heldArrows.clear();
  updateTilt();
  worker?.terminate();
  worker = undefined;
  stop.disabled = true;
  sideKey.disabled = true;
  say(sideKey, '按下侧键');
}

function fail(error) {
  endRun();
  if (!renderedFrames) {
    idleMode = 'empty';
    drawIdle();
  }
  status(error instanceof Error ? error.message : String(error), true);
}

async function loadAsset(path) {
  const response = await fetch('./runtime/' + path + (path === 'esp32sim.wasm' ? '?v=12' : ''));
  if (!response.ok) throw new Error(tr('无法读取运行文件 {0}', path));
  return response.arrayBuffer();
}

function loadRuntime() {
  runtimePromise ??= Promise.all([loadAsset('esp32sim.wasm'), ...inputs.map(({ path }) => loadAsset(path))])
    .catch((error) => { runtimePromise = undefined; throw error; });
  return runtimePromise;
}

function drawFrame(data) {
  const frame = new DataView(data);
  if (data.byteLength !== 5 + displaySize ** 2 * 2 || frame.getUint8(0) !== 1 ||
      frame.getUint16(1, true) !== displaySize || frame.getUint16(3, true) !== displaySize) return;
  // The payload starts on byte 5, so read it as little-endian words through the view.
  for (let i = 0; i < pixelWords.length; i++) pixelWords[i] = palette[frame.getUint16(5 + i * 2, true)];
  context.putImageData(pixels, 0, 0);
  idleMode = undefined;
  scene.showCanvas(surface, Number(angle.value), Number(zoom.value) / 100);
  renderedFrames++;
  say(frameCounter, '{0} 帧', renderedFrames);
  if (renderedFrames === 1) {
    clearTimeout(noFrameTimer);
    status('{0} · v{1} · 运行中', false, active.project, active.version);
  }
}

function schedulePaint() {
  if (paintRequest) return;
  paintRequest = requestAnimationFrame(() => {
    paintRequest = 0;
    if (!pendingFrame) {
      scene.view(Number(angle.value), Number(zoom.value) / 100);
      return;
    }
    const { bin, session, ack } = pendingFrame;
    pendingFrame = undefined;
    try { drawFrame(bin); }
    finally { if (ack) session.postMessage({ op: 'frame-ack' }); }
  });
}

function queueFrame(session, { bin, ack }) {
  if (readingFirmware) {
    if (ack) session.postMessage({ op: 'frame-ack' });
    return;
  }
  if (pendingFrame?.ack) pendingFrame.session.postMessage({ op: 'frame-ack' });
  pendingFrame = { bin, ack, session };
  schedulePaint();
}

function drawIdle() {
  if (!scene || !idleMode || pendingFrame) return;
  const ink = idle.getContext('2d');
  ink.fillStyle = '#1f171c';
  ink.fillRect(0, 0, displaySize, displaySize);
  ink.lineWidth = 1;
  ink.strokeStyle = '#714d5c';
  ink.beginPath();
  ink.arc(180, 180, 146, 0, 2 * Math.PI);
  ink.setLineDash([4, 6]);
  ink.stroke();
  ink.setLineDash([]);
  ink.lineWidth = 3;
  ink.lineCap = 'round';
  ink.lineJoin = 'round';
  if (idleMode === 'empty') {
    ink.strokeStyle = '#f3cbd8';
    ink.beginPath();
    ink.moveTo(180, 158);
    ink.lineTo(180, 123);
    ink.moveTo(166, 136);
    ink.lineTo(180, 122);
    ink.lineTo(194, 136);
    ink.moveTo(156, 151);
    ink.lineTo(156, 166);
    ink.lineTo(204, 166);
    ink.lineTo(204, 151);
    ink.stroke();
  } else {
    // Loading replaces the upload arrow with a spinner on a faint track.
    const spin = (performance.now() % 1100) / 1100 * 2 * Math.PI;
    ink.strokeStyle = '#714d5c';
    ink.beginPath();
    ink.arc(180, 145, 22, 0, 2 * Math.PI);
    ink.stroke();
    ink.strokeStyle = '#f3cbd8';
    ink.beginPath();
    ink.arc(180, 145, 22, spin, spin + 1.7);
    ink.stroke();
  }
  ink.textAlign = 'center';
  ink.fillStyle = '#fff7f3';
  ink.font = '700 19px "Sugar Text", system-ui, sans-serif';
  ink.fillText(tr(idleMode === 'empty' ? '拖入固件 .bin' : idleMode), 180, 204, 250);
  if (idleMode === 'empty') {
    ink.fillStyle = '#dfc1c9';
    ink.font = '15px "Sugar Text", system-ui, sans-serif';
    ink.fillText(tr('也可点此选择文件'), 180, 230, 250);
  }
  scene.showCanvas(idle, Number(angle.value), Number(zoom.value) / 100);
  if (idleMode !== 'empty') scheduleIdleSpin();
}

// The spinner has to keep redrawing while a firmware loads; ~14 redraws a second is enough.
let idleSpinRequest = 0;
let idleSpinAt = 0;
function scheduleIdleSpin() {
  if (idleSpinRequest) return;
  idleSpinRequest = requestAnimationFrame((now) => {
    idleSpinRequest = 0;
    if (!idleMode || idleMode === 'empty' || pendingFrame) return;
    if (now - idleSpinAt < 70) { scheduleIdleSpin(); return; }
    idleSpinAt = now;
    drawIdle();
  });
}

document.addEventListener('simulator-language', drawIdle);
document.fonts.ready.then(drawIdle);

// 互联网转发依赖本机模拟器的 WebSocket 服务；线上页面没有这条链路，只保留虚拟热点和共享凭证。
const relayOnline = !['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname);
const localWifi = () => (relayOnline ? { ...savedWifi(), internet: false } : savedWifi());

async function boot(bytes, identity, id) {
  if (id !== requestId) return;
  endRun();
  active = { bytes, ...identity };
  firmwareList.value = active.id;
  say(playHint, {
    sugarat_race: '进入 Solo 后，在左侧「设备倾斜」点「回正」，再点 Start here 校准。比赛中可用左侧摇杆调试倾斜，或按住 ← / → 转向。',
    sugarat_fluid: '拖动设备倾斜滑块改变重力方向。点圆屏中央换色，向右滑打开菜单。',
    sugarat_zodiac: defaultHint,
  }[identity.project] || '圆屏支持点按和滑动。需要体感的玩法可调整设备倾斜。');
  playHint.hidden = false;
  restart.disabled = false;
  log.textContent = '';
  renderedFrames = 0;
  say(frameCounter, '{0} 帧', 0);
  idleMode = '加载固件中…';
  drawIdle();
  status('正在加载固件 · {0}', false, active.project);
  const [wasm, ...images] = await loadRuntime();
  if (id !== requestId) return;
  const wifi = localWifi();
  say(wifiRelayStatus, wifi.internet ? '正在开启互联网转发…' : '互联网转发关闭');
  const flashImages = inputs.map(({ path, ...location }, index) => ({ ...location, data: images[index] }));
  if (wifi.shared) flashImages.push({ at: 0x9000, data: sharedNvs(wifi) });
  const relayUrl = wifi.internet ? new URL('./wifi-relay', location.href.replace(/^http/, 'ws')).href : undefined;
  const session = new Worker('./runtime/worker.js?v=12', { type: 'module' });
  worker = session;
  stop.disabled = false;
  let loaded = 0;
  session.onerror = () => {
    if (session === worker) fail('模拟器运行错误，请查看控制台');
  };
  session.onmessage = ({ data }) => {
    if (session !== worker) return;
    phone.handle(data);
    if (data.powerState) {
      phone.setRunning(false);
      running = false;
      poweredDown = true;
      keyHeld = false;
      clearTimeout(keyRelease);
      clearTimeout(noFrameTimer);
      pendingFrame = undefined;
      speaker.reset();
      microphone.setAvailable(false);
      scene.keyPressed(false);
      if (readingFirmware) drawIdle();
      else scene.clearFrame();
      touchHint.hidden = true;
      playHint.hidden = true;
      tiltPointer = undefined;
      tiltPad.removeAttribute('data-dragging');
      motion.disabled = true;
      say(sideKey, '按侧键开机');
      status(data.powerState === 'off' ? '已关机 · 按侧键开机' : '已休眠 · 按侧键唤醒');
      return;
    }
    if (data.pace) guestSpeed = Math.min(1, Math.max(.05, data.pace.speed));
    if (data.relayState) say(wifiRelayStatus, data.relayState === 'connected' ?
      '互联网转发已开启' : '互联网转发不可用，虚拟 Wi-Fi 仍可连接');
    if (data.micError) microphone.stop('模拟器无法读取麦克风采样');
    if (data.log) appendLog('[模拟器] ' + data.log + '\n');
    if (data.ready) session.postMessage({ op: 'create', board: 'sugarat-v1', flash_mb: 32, psram_mb: 8 });
    if (data.created === false) return fail('无法初始化 Sugarat V1');
    if (data.created) {
      for (const image of flashImages) session.postMessage({ op: 'load', ...image });
      session.postMessage({ op: 'wifi', spec: accessPointSpec(wifi) });
      session.postMessage({ op: 'load', kind: 3, data: bytes });
    }
    if (data.loaded !== undefined) {
      if (!data.ok) return fail('固件或分区加载失败，请查看日志');
      loaded++;
      if (loaded === flashImages.length + 1) session.postMessage({ op: 'start', relayUrl });
    }
    if (data.started === false) return fail('固件启动失败，请查看日志');
    if (data.started) {
      phone.setRunning(true);
      running = true;
      playHint.hidden = false;
      sideKey.disabled = false;
      say(sideKey, '按下侧键');
      motion.disabled = false;
      microphone.setAvailable(true);
      updateTilt();
      if (!renderedFrames) status('已启动 ESP32-S3 · 等待圆屏首帧');
    }
    if (data.text) {
      const message = JSON.parse(data.text);
      if (message.t === 'serial' && message.src === 'uart0') appendLog(message.data);
      if (message.t === 'emu') appendLog('[模拟器] ' + message.msg + '\n');
    }
    if (data.bin) {
      if (new Uint8Array(data.bin)[0] === 2) speaker.play(data.bin);
      else queueFrame(session, data);
    }
    if (data.stopped !== undefined) fail('固件模拟已停止，请查看日志');
  };
  session.postMessage({ op: 'init', wasm, frameAck: true });
  noFrameTimer = setTimeout(() => {
    if (session === worker && !renderedFrames) status('尚未收到圆屏数据，请查看启动日志', true);
  }, 30000);
}

function libraryNotice(message = '') {
  notice.hidden = !message;
  say(notice, message);
}

function showFirmwareList() {
  const current = firmwareList.value;
  const entries = [...firmwareEntries.values()];
  const nameCounts = new Map();
  for (const { name } of entries) nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);
  const placeholder = firmwareList.options[0];
  firmwareList.replaceChildren(placeholder, ...entries.map(({ id, name }) => {
    const label = nameCounts.get(name) > 1 ? name + ' · ' + id.slice(0, 8) : name;
    const option = new Option(label, id);
    option.title = label;
    return option;
  }));
  firmwareList.value = firmwareEntries.has(current) ? current : '';
}

function parseFirmware(bytes) {
  if (bytes.byteLength > 0xfe0000) throw new Error('应用超过 V1 单应用分区容量');
  try { return applicationIdentity(new Uint8Array(bytes)); }
  catch { throw new Error('请选择完整的 ESP32-S3 应用 .bin'); }
}

async function saveImportedFirmware(name, bytes) {
  const id = sha(new Uint8Array(bytes));
  const existing = firmwareEntries.get(id);
  if (existing) return existing;
  const entry = { id, name };
  try {
    await cacheFirmware(entry, bytes);
  } catch {
    sessionImages.set(id, bytes);
  }
  firmwareEntries.set(id, entry);
  showFirmwareList();
  return entry;
}

async function readListedFirmware(entry) {
  if (entry.url) {
    const response = await fetch(entry.url);
    if (!response.ok) throw new Error('无法读取运行文件 {0}');
    const bytes = await response.arrayBuffer();
    if (sha(new Uint8Array(bytes)) !== entry.id) throw new Error('默认固件校验失败');
    return bytes;
  }
  try {
    const bytes = sessionImages.get(entry.id) ?? await cachedImage(entry.id);
    if (bytes) return bytes;
  } catch { /* A failed read and an evicted image both require the original file. */ }
  throw new Error('缓存的固件无法读取，请重新拖入文件。');
}

async function openFirmware(read, entry, importing = false) {
  if (!scene) return;
  const id = ++requestId;
  libraryNotice();
  readingFirmware = true;
  if (pendingFrame?.ack) pendingFrame.session.postMessage({ op: 'frame-ack' });
  pendingFrame = undefined;
  idleMode = '加载固件中…';
  drawIdle();
  if (!worker) {
    status('正在读取 {0}', false, entry.name);
  }
  let starting = false;
  try {
    if (!/\.bin$/i.test(entry.name)) throw new Error('请选择 .bin 固件文件');
    const bytes = await read(entry);
    if (id !== requestId) return;
    const identity = parseFirmware(bytes);
    if (importing) entry = await saveImportedFirmware(entry.name, bytes);
    if (id !== requestId) return;
    if (sessionImages.has(entry.id)) libraryNotice('浏览器未能保存此固件。本页内仍可切换。');
    starting = true;
    await boot(bytes, { ...identity, id: entry.id }, id);
  } catch (error) {
    if (id !== requestId) return;
    readingFirmware = false;
    const message = error instanceof Error ? error.message : String(error);
    const values = message === '无法读取运行文件 {0}' ? [entry.name] : [];
    if (worker && !starting) {
      if (poweredDown) {
        idleMode = undefined;
        scene.clearFrame();
      } else if (renderedFrames) {
        idleMode = undefined;
        scene.showCanvas(surface, Number(angle.value), Number(zoom.value) / 100);
      }
      firmwareList.value = active.id;
      notice.hidden = false;
      say(notice, message, ...values);
      return;
    }
    if (!starting) firmwareList.value = '';
    renderedFrames = 0;
    say(frameCounter, '{0} 帧', 0);
    fail(values.length ? tr(message, ...values) : error);
  }
}

async function loadFirmwareList() {
  try {
    for (const entry of await cachedFirmware()) {
      if (!firmwareEntries.has(entry.id)) firmwareEntries.set(entry.id, entry);
    }
    showFirmwareList();
  } catch {
    libraryNotice('无法读取浏览器中的固件列表。');
  }
}

function tiltAxis(value, negative, positive) {
  const override = Number(heldArrows.has(positive)) - Number(heldArrows.has(negative));
  return override ? 28 * override : value;
}

function degrees(value) { return (value < 0 ? '−' + -value : value) + '°'; }

function updateTilt() {
  const r = tiltAxis(tilt.roll, 'ArrowLeft', 'ArrowRight');
  const p = tiltAxis(tilt.pitch, 'ArrowUp', 'ArrowDown');
  get('roll-value').textContent = degrees(r);
  get('pitch-value').textContent = degrees(p);
  const x = r / 60 * 62;
  const y = p / 90 * 62;
  tiltThumb.style.left = 50 + x / 2 + '%';
  tiltThumb.style.top = 50 + y / 2 + '%';
  tiltVector.setAttribute('d', 'M100 100L' + [100 + x, 100 + y].join(' '));
  if (running) worker?.postMessage({ op: 'tilt', roll: r, pitch: p });
}

function dragTilt(event) {
  const bounds = tiltPad.getBoundingClientRect();
  const radius = Math.min(bounds.width, bounds.height) * .31;
  const x = (event.clientX - bounds.left - bounds.width / 2) / radius;
  const y = (event.clientY - bounds.top - bounds.height / 2) / radius;
  const distance = Math.max(1, Math.hypot(x, y));
  tilt.roll = Math.round(x / distance * 60);
  tilt.pitch = Math.round(y / distance * 90);
  updateTilt();
}

tiltPad.addEventListener('pointerdown', (event) => {
  if (!running || tiltPointer !== undefined || event.button !== 0) return;
  tiltPointer = event.pointerId;
  tiltPad.setPointerCapture(tiltPointer);
  tiltPad.setAttribute('data-dragging', '');
  if (!tiltThumb.contains(event.target)) dragTilt(event);
});
tiltPad.addEventListener('pointermove', (event) => {
  if (tiltPointer === event.pointerId) dragTilt(event);
});
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  tiltPad.addEventListener(name, (event) => {
    if (tiltPointer !== event.pointerId) return;
    tiltPointer = undefined;
    tiltPad.removeAttribute('data-dragging');
  });
}
get('level').addEventListener('click', () => {
  tilt.roll = tilt.pitch = 0;
  heldArrows.clear();
  updateTilt();
});
window.addEventListener('keydown', (event) => {
  if (!running || !arrowKeys.includes(event.key) || event.metaKey || event.ctrlKey || event.altKey ||
      (event.target !== tiltThumb && event.target?.matches?.('button, input, textarea, select, summary, [contenteditable]'))) return;
  event.preventDefault();
  if (heldArrows.has(event.key)) return;
  heldArrows.add(event.key);
  updateTilt();
});
window.addEventListener('keyup', (event) => {
  if (!heldArrows.delete(event.key)) return;
  event.preventDefault();
  updateTilt();
});
window.addEventListener('blur', () => {
  if (!heldArrows.size) return;
  heldArrows.clear();
  updateTilt();
});

function send(message) {
  if (running) worker?.postMessage({ op: 'text', data: JSON.stringify(message) });
}

function point(hit) {
  return { x: Math.min(displaySize - 1, Math.max(0, Math.floor(hit.x * displaySize))),
    y: Math.min(displaySize - 1, Math.max(0, Math.floor(hit.y * displaySize))) };
}

function sendTouch(position, down) { send({ t: 'touch', ...position, down: down ? 1 : 0 }); }
function pressKey() {
  if (poweredDown && worker) {
    poweredDown = false;
    sideKey.disabled = true;
    renderedFrames = 0;
    say(frameCounter, '{0} 帧', 0);
    status('正在开机…');
    worker.postMessage({ op: 'power-on' });
    return;
  }
  if (!running || keyHeld) return;
  clearTimeout(keyRelease);
  keyHeld = true;
  keyPressedAt = performance.now();
  scene.keyPressed(true);
  send({ t: 'btn', pin: 6, v: 1 });
}

function releaseKey() {
  if (!keyHeld) return;
  keyHeld = false;
  scene.keyPressed(false);
  // The firmware polls and debounces the key in guest time.
  const remaining = Math.min(800, 52 / guestSpeed) - (performance.now() - keyPressedAt);
  keyRelease = setTimeout(() => send({ t: 'btn', pin: 6, v: 0 }), Math.max(0, remaining));
}

function releaseTouch() {
  clearTimeout(tapRelease);
  if (!pendingRelease) return;
  sendTouch(pendingRelease, false);
  pendingRelease = undefined;
}

function releaseGesture(event) {
  if (gesture?.id !== event.pointerId) return;
  const { mode, position, pressedAt, dragged, browse } = gesture;
  gesture = undefined;
  badge.removeAttribute('data-dragging');
  if (browse && !dragged && event.type === 'pointerup') get('file').click();
  else if (mode === 'key') releaseKey();
  else if (mode === 'touch') {
    // ESP32 touch is polled. A quick mouse click can start and finish between guest polls.
    pendingRelease = position;
    const minimum = Math.min(520, 40 / guestSpeed);
    const remaining = minimum - (performance.now() - pressedAt);
    if (event.type === 'pointerup' && remaining > 0) tapRelease = setTimeout(releaseTouch, remaining);
    else releaseTouch();
  }
}

function showView() {
  const degrees = Number(angle.value);
  const percent = Number(zoom.value);
  get('angle-value').textContent = (degrees < 0 ? '−' + -degrees : degrees) + '°';
  get('zoom-value').textContent = percent + '%';
  const radians = degrees * Math.PI / 180;
  const orbitDot = get('orbit-dot');
  orbitDot.setAttribute('cx', 18 + 16 * Math.sin(radians));
  orbitDot.setAttribute('cy', 18 + 6 * Math.cos(radians));
  const marker = 7 + 22 * (percent - Number(zoom.min)) / (Number(zoom.max) - Number(zoom.min));
  get('zoom-marker').setAttribute('x1', marker);
  get('zoom-marker').setAttribute('x2', marker);
  schedulePaint();
}

function updateZoom(value) {
  if (gesture?.mode === 'touch') return;
  zoom.value = String(value);
  showView();
}

setupDrawers(get);
try {
  scene = new DeviceScene(badge);
  showView();
  drawIdle();
  for (const slider of [angle, zoom]) slider.addEventListener('input', showView);
  function updateLockLabel() {
    const action = tr(locked ? '解锁视角' : '锁定视角');
    cameraLock.setAttribute('aria-label', action);
    cameraLock.title = action;
  }
  document.addEventListener('simulator-language', updateLockLabel);
  cameraLock.addEventListener('click', () => {
    if (gesture) return;
    locked = !locked;
    releaseTouch();
    touchHint.hidden = true;
    badge.toggleAttribute('data-locked', locked);
    cameraLock.setAttribute('aria-pressed', String(locked));
    updateLockLabel();
    cameraLock.querySelector('use').setAttribute('href', './icons.svg#' + (locked ? 'lock' : 'unlock'));
  });
  get('angle-reset').addEventListener('click', () => { angle.value = '0'; showView(); });
  get('zoom-reset').addEventListener('click', () => updateZoom(100));
  get('zoom-in').addEventListener('click', () => updateZoom(Number(zoom.value) + 5));
  get('zoom-out').addEventListener('click', () => updateZoom(Number(zoom.value) - 5));
  let wheelZoom = Number(zoom.value);
  let lastWheel = 0;
  badge.addEventListener('wheel', (event) => {
    if (event.ctrlKey || !event.deltaY) return;
    event.preventDefault();
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? badge.clientHeight : 1);
    if (event.timeStamp - lastWheel > 180 || Math.abs(Number(zoom.value) - wheelZoom) > 1) wheelZoom = Number(zoom.value);
    lastWheel = event.timeStamp;
    wheelZoom = Math.max(Number(zoom.min), Math.min(Number(zoom.max), wheelZoom - delta * .12));
    updateZoom(Math.round(wheelZoom));
  }, { passive: false });
  badge.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || gesture) return;
    const hit = scene.hit(event.clientX, event.clientY);
    if (hit === 'key' && (running || poweredDown)) {
      badge.setPointerCapture(event.pointerId);
      gesture = { id: event.pointerId, mode: 'key' };
      pressKey();
      return;
    }
    if (poweredDown && hit && hit !== 'key') return;
    const browse = idleMode === 'empty' && hit && hit !== 'key';
    if (locked && !browse && (!running || !hit || (hit !== 'key' && !renderedFrames))) return;
    releaseTouch();
    touchHint.hidden = true;
    badge.setPointerCapture(event.pointerId);
    const id = event.pointerId;
    const position = hit && hit !== 'key' && running && renderedFrames ? point(hit) : undefined;
    if (!locked || browse) {
      gesture = { id, mode: 'orbit', x: event.clientX, y: event.clientY, angle: Number(angle.value), dragged: false, browse };
    } else {
      gesture = { id, mode: 'touch', position, pressedAt: performance.now() };
      sendTouch(position, true);
    }
  });
  badge.addEventListener('pointermove', (event) => {
    if (gesture?.id === event.pointerId && gesture.mode === 'orbit') {
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      if (!gesture.dragged && Math.hypot(dx, dy) < 5) return;
      gesture.dragged = true;
      if (locked) return;
      badge.setAttribute('data-dragging', '');
      const degrees = Math.round(gesture.angle + dx * .46);
      angle.value = String(((degrees + 180) % 360 + 360) % 360 - 180);
      showView();
      return;
    }
    if (!locked && idleMode === 'empty' && !gesture) {
      const over = scene.hit(event.clientX, event.clientY);
      badge.style.cursor = over && over !== 'key' ? 'pointer' : '';
      return;
    }
    if (!locked && (gesture || fileOver || !running || !renderedFrames || event.pointerType !== 'mouse')) {
      badge.style.cursor = '';
      touchHint.hidden = true;
      return;
    }
    const hit = scene.hit(event.clientX, event.clientY);
    if (!locked) {
      badge.style.cursor = '';
      touchHint.hidden = !hit || hit === 'key';
      if (!touchHint.hidden) {
        touchHint.style.left = Math.max(8, Math.min(event.clientX + 15, innerWidth - touchHint.offsetWidth - 8)) + 'px';
        touchHint.style.top = Math.min(event.clientY + 18, innerHeight - touchHint.offsetHeight - 8) + 'px';
      }
      return;
    }
    badge.style.cursor = running && hit ? 'pointer' : '';
    scene.keyHovered(running && hit === 'key');
    if (gesture?.id !== event.pointerId || gesture.mode !== 'touch' || !hit || hit === 'key') return;
    const position = point(hit);
    if (position.x === gesture.position.x && position.y === gesture.position.y) return;
    gesture.position = position;
    sendTouch(position, true);
  });
  badge.addEventListener('pointerleave', () => { scene.keyHovered(false); touchHint.hidden = true; });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) badge.addEventListener(name, releaseGesture);
  sideKey.addEventListener('pointerdown', (event) => { if (event.button !== 0) return; sideKey.setPointerCapture(event.pointerId); pressKey(); });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) sideKey.addEventListener(name, releaseKey);
  sideKey.addEventListener('keydown', (event) => {
    if (!['Space', 'Enter'].includes(event.code)) return;
    event.preventDefault();
    if (!event.repeat) pressKey();
  });
  sideKey.addEventListener('keyup', (event) => { if (['Space', 'Enter'].includes(event.code)) releaseKey(); });
  sideKey.addEventListener('blur', releaseKey);
} catch {
  status('WebGL 初始化失败，请用支持 WebGL 2 的浏览器打开', true);
  firmwareList.disabled = true;
  get('file').disabled = true;
}

const drop = get('drop');
const choose = (file) => {
  if (!file) return;
  void openFirmware(() => {
    if (file.size > 0xfe0000) throw new Error('应用超过 V1 单应用分区容量');
    return file.arrayBuffer();
  }, { name: file.name }, true);
};
function showFileDrop(over) {
  clearTimeout(fileDropTimer);
  if (over) fileDropTimer = setTimeout(() => showFileDrop(false), 1000);
  if (fileOver === over) return;
  fileOver = over;
  get('receive-overlay').hidden = !over;
  drop.toggleAttribute('data-over', over);
  touchHint.hidden = true;
}

for (const name of ['dragenter', 'dragover']) document.addEventListener(name, (event) => {
  if (!event.dataTransfer?.types.includes('Files')) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'copy';
  showFileDrop(true);
});
document.addEventListener('dragleave', (event) => {
  if (event.relatedTarget) return;
  const edge = event.clientX <= 0 || event.clientY <= 0 || event.clientX >= innerWidth || event.clientY >= innerHeight;
  if (edge || event.target === document.documentElement) showFileDrop(false);
});
window.addEventListener('blur', () => showFileDrop(false));
document.addEventListener('dragend', () => showFileDrop(false));
document.addEventListener('drop', (event) => {
  if (!fileOver && !event.dataTransfer?.types.includes('Files')) return;
  event.preventDefault();
  showFileDrop(false);
  choose(event.dataTransfer?.files[0]);
});
get('file').addEventListener('change', (event) => {
  choose(event.currentTarget.files[0]);
  event.currentTarget.value = '';
});
firmwareList.addEventListener('change', () => {
  const entry = firmwareEntries.get(firmwareList.value);
  if (entry) void openFirmware(readListedFirmware, entry);
});
function restartCurrent() {
  if (!active || !scene) return;
  const id = ++requestId;
  void boot(active.bytes, active, id).catch((error) => { if (id === requestId) fail(error); });
}
restart.addEventListener('click', restartCurrent);
function showWifi() {
  const settings = localWifi();
  ssidField.value = settings.ssid;
  passwordField.value = settings.password;
  internetField.checked = settings.internet;
  wifiScan.setAttribute('aria-pressed', String(settings.internet && !settings.shared));
  wifiShare.setAttribute('aria-pressed', String(settings.internet && settings.shared));
  say(wifiStatus, settings.shared
    ? '{0} · 启动时注入凭证，兼容固件可自动连接'
    : '{0} · 可在固件的 Wi-Fi 页面扫描并连接', settings.ssid);
  say(wifiRelayStatus, relayOnline ? '线上模拟器不提供互联网转发' : settings.internet ? '已启用互联网转发，下次启动生效' : '互联网转发关闭');
}
if (relayOnline) {
  for (const id of ['wifi-scan', 'wifi-share']) get(id).hidden = true;
  internetField.closest('label').hidden = true;
}
showWifi();
function applyWifi(settings) {
  try {
    saveWifi(relayOnline ? { ...settings, internet: false } : settings);
  } catch {
    say(wifiStatus, '浏览器未允许保存 Wi-Fi 设置');
    return;
  }
  showWifi();
  if (worker) restartCurrent();
}
wifiScan.addEventListener('click', () => applyWifi({ ...savedWifi(), shared: false, internet: true }));
wifiShare.addEventListener('click', () => applyWifi({ ...savedWifi(), shared: true, internet: true }));

get('wifi-form').addEventListener('submit', (event) => {
  event.preventDefault();
  try {
    applyWifi({ ...wifiSettings(ssidField.value, passwordField.value), shared: true, internet: internetField.checked });
  } catch (error) {
    say(wifiStatus, error.message);
    return;
  }
});
get('wifi-clear').addEventListener('click', () => {
  try { clearWifi(); }
  catch { say(wifiStatus, '浏览器未允许更改本地凭证'); return; }
  showWifi();
  if (worker) restartCurrent();
});
stop.addEventListener('click', () => {
  ++requestId;
  endRun();
  libraryNotice();
  showWifi();
  status('已停止');
  firmwareList.value = '';
  renderedFrames = 0;
  say(frameCounter, '{0} 帧', 0);
  idleMode = 'empty';
  playHint.hidden = true;
  drawIdle();
});
get('clear').addEventListener('click', () => { log.textContent = ''; });
window.addEventListener('pagehide', () => endRun());

// 开发模块：提示词与桌面端下载都取官网开发者页面使用的同一份变量。
const devDialog = get('dev-dialog');
get('dev-prompt').value = handoff;
get('dev-open').addEventListener('click', () => devDialog.showModal());
get('dev-close').addEventListener('click', () => devDialog.close());
get('dev-copy').addEventListener('click', () => copyPrompt(handoff, get('dev-copy-status'), get('dev-prompt')));
get('dev-download').addEventListener('click', async () => {
  const button = get('dev-download'), note = get('dev-download-status');
  button.disabled = true;
  say(note, '正在查找最新版本…');
  try {
    const installer = await latestMacDownload(AbortSignal.timeout(20000));
    if (!installer) { say(note, '暂时没有可用的桌面端安装包。'); return; }
    location.assign(installer.url);
    say(note, '已开始下载 Sugarat {0}。', installer.version);
  } catch {
    say(note, '无法获取最新版本，请稍后重试。');
  } finally {
    button.disabled = false;
  }
});

// 预览玩法：下载该玩法最新发布的固件并直接运行。
async function previewPlay(playId) {
  const controller = new AbortController();
  status('正在读取玩法…');
  try {
    const play = await detail(playId, controller.signal);
    if (isLauncherPlay(play)) throw new Error(tr('启动器固件不能在模拟器中预览。'));
    const release = play.publishedVersion;
    if (!release) throw new Error(tr('这个玩法还没有可下载的固件版本。'));
    await openFirmware(() => getPackage(play, controller.signal, (received, total) => {
      status('正在下载固件 {0}%', false, Math.floor(received * 100 / total));
    }), { name: release.firmware.filename }, true);
  } catch (error) {
    if (!controller.signal.aborted) status(error instanceof Error ? error.message : String(error), true);
  }
}

if (scene) void loadFirmwareList();
const previewId = new URLSearchParams(location.search).get('play');
if (scene && previewId && /^[1-9]\d*$/.test(previewId)) void previewPlay(previewId);
