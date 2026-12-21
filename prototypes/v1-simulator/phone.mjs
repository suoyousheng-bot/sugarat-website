import { say } from './language.mjs';
import { sha } from '../../src/web/firmware-validation.js';

const empty = () => new ArrayBuffer(0);
const text = new TextDecoder();
// Only render the reviewed Cover v0.2.4 page. Imported firmware can still
// join the virtual network, but it cannot provide scripts for the photo picker.
const coverAssets = [
  ['/gallery', '8f5b6c58810b32a56ae4f8054800fb3f09475414d7eaa2d4c77d943be7269a22'],
  ['/style.css', '45ca76cf70b24771ead4fd00ebf62e4ba068f776176d293c6c25d8ea3b78db6d'],
  ['/app.js', '3e74e752f78d22a2dbc7d50a0b0757804b256074d354bcf71fc4d2988b0cfc56'],
  ['/font.woff2', 'a43749c3990f312464132655ccc5733e911c15a7fb13e2effe700e4132442948'],
];

export function setupPhone(get, currentWorker) {
  const form = get('phone-form');
  const network = get('phone-network');
  const credentials = get('phone-credentials');
  const password = get('phone-password');
  const join = get('phone-join');
  const open = get('phone-open');
  const status = get('phone-status');
  const frame = get('phone-portal');
  const browser = get('phone-browser');
  let running = false;
  let connected = false;
  let joining = false;
  let hotspot = null;
  let enteringPassword = false;
  let joinedName = '';
  let generation = 0;
  let timeout, port, pending;
  let nextId = 0;
  let loading = false;

  function update() {
    network.hidden = !hotspot;
    network.disabled = connected || joining || loading;
    get('phone-network-name').textContent = hotspot?.ssid || '';
    get('phone-network-lock').toggleAttribute('hidden', !hotspot?.secured);
    credentials.hidden = join.hidden = !enteringPassword || !hotspot?.secured || connected;
    join.disabled = password.disabled = joining || !hotspot?.secured;
    open.disabled = !connected || loading;
  }

  function showScanStatus() {
    if (!running) say(status, '请先运行固件。');
    else if (hotspot) say(status, '选择设备热点。');
    else say(status, '正在扫描设备热点…请先在圆屏上开启热点。');
  }

  function closePortal() {
    generation++;
    port?.close();
    port = undefined;
    browser.hidden = true;
    frame.onload = null;
    frame.removeAttribute('src');
    form.hidden = false;
    loading = false;
  }

  function rejectPending() {
    if (!pending) return;
    clearTimeout(pending.timer);
    pending.reject(new Error('Phone connection closed'));
    pending = undefined;
  }

  function request(requestData) {
    const session = currentWorker();
    if (!session || !connected || pending) return Promise.reject(new Error('Phone is not ready'));
    const id = ++nextId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(rejectPending, 24000);
      pending = { id, resolve, reject, timer };
      session.postMessage({ op: 'phone-request', id, ...requestData }, [requestData.body]);
    });
  }

  function handle({ phoneState, phoneResponse, phoneHotspot }) {
    if (phoneHotspot !== undefined) {
      hotspot = phoneHotspot;
      enteringPassword = false;
      password.value = '';
      if (!connected && !joining) showScanStatus();
      update();
    }
    if (phoneResponse && pending?.id === phoneResponse.id) {
      clearTimeout(pending.timer);
      const completed = pending;
      pending = undefined;
      if (phoneResponse.error) completed.reject(new Error('Device unavailable'));
      else completed.resolve(phoneResponse);
    }
    if (!phoneState) return;
    clearTimeout(timeout);
    joining = false;
    connected = phoneState === 'connected';
    if (connected) password.value = '';
    say(status, connected ? '已连接到 {0}' : phoneState === 'error' ? '无法连接，请检查热点名称和密码。' : '设备热点已断开。', joinedName);
    update();
  }

  function connect() {
    if (!running || !currentWorker() || !hotspot || joining) return;
    const { ssid, secured } = hotspot;
    const pass = secured ? password.value : '';
    if (secured && !/^[ -~]{8,63}$/.test(pass)) {
      say(status, '请输入 8–63 位热点密码。');
      return;
    }
    clearTimeout(timeout);
    closePortal();
    rejectPending();
    connected = false;
    joining = true;
    joinedName = ssid;
    say(status, '正在连接 {0}…', ssid);
    update();
    currentWorker().postMessage({ op: 'phone-join', ssid, password: pass });
    timeout = setTimeout(() => {
      currentWorker()?.postMessage({ op: 'phone-leave' });
      joining = false;
      say(status, '未能连接。请确认设备热点已开启，并核对密码。');
      update();
    }, 20000);
  }

  network.addEventListener('click', () => {
    if (!hotspot?.secured) return connect();
    enteringPassword = true;
    update();
    password.focus();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    connect();
  });

  function getAsset(path) {
    return request({ method: 'GET', path, body: empty() });
  }

  open.addEventListener('click', async () => {
    if (loading || !connected) return;
    const current = ++generation;
    loading = true;
    say(status, '正在打开管理页…');
    update();
    try {
      const entry = await getAsset('/');
      const target = /^http:\/\/192\.168\.4\.1\/gallery#([a-f0-9]{32})$/.exec(entry.location);
      if (entry.status !== 302 || !target) {
        if (current === generation) say(status, '此设备管理页暂不支持预览。');
        return;
      }
      const assets = [];
      for (const [path, digest] of coverAssets) {
        const asset = await getAsset(path);
        if (current !== generation) return;
        if (asset.status !== 200 || sha(new Uint8Array(asset.body)) !== digest) {
          say(status, '此设备管理页暂不支持预览。');
          return;
        }
        assets.push(asset);
      }
      const [html, css, js, font] = assets;

      frame.onload = () => {
        frame.onload = null;
        if (current !== generation) return;
        const channel = new MessageChannel();
        port = channel.port1;
        port.onmessage = async ({ data }) => {
          if (current !== generation || typeof data?.path !== 'string' || !data.path.startsWith('/api/') ||
              !(data.body instanceof ArrayBuffer)) return;
          try {
            const response = await request({
              method: data.method, path: data.path, token: data.token, body: data.body, contentType: data.contentType,
            });
            if (current === generation) port.postMessage({ ...response, id: data.id }, [response.body]);
          } catch {
            if (current === generation) port.postMessage({ id: data.id, error: true });
          }
        };
        frame.contentWindow.postMessage({
          type: 'sugarat-portal', html: text.decode(html.body), css: text.decode(css.body),
          js: js.body, font: font.body,
        }, '*', [channel.port2, js.body, font.body]);
      };
      frame.src = './phone-portal.html?v=1#' + target[1];
      form.hidden = true;
      browser.hidden = false;
    } catch {
      if (current === generation) say(status, '无法打开设备的管理页，请重新连接后再试。');
    } finally {
      if (current === generation) {
        loading = false;
        update();
      }
    }
  });

  get('phone-back').addEventListener('click', () => {
    closePortal();
    rejectPending();
    if (connected) say(status, '已连接到 {0}', joinedName);
    update();
    open.focus();
  });

  function setRunning(value) {
    running = value;
    if (!value) {
      clearTimeout(timeout);
      connected = joining = enteringPassword = false;
      hotspot = null;
      rejectPending();
      closePortal();
      password.value = '';
    }
    showScanStatus();
    update();
  }

  setRunning(false);
  return { setRunning, handle };
}
