import { accountRequest, refreshAccount } from './platform-account.js';
import { writeBot } from './platform-client.js';

import template from './saycraft-pair.html';

customElements.define('saycraft-pair', class extends HTMLElement {
  connectedCallback() {
    const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
    root.innerHTML = '<link rel="stylesheet" href="/assets/saycraft/pair.css">' + template;
    this.controller = new AbortController();
    mount(root, this.controller.signal);
  }
  disconnectedCallback() { this.controller.abort(); }
});

function mount(root, signal) {
  const $ = selector => root.querySelector(selector);
  const add = $('#add'), dialog = $('dialog'), code = $('input'), submit = $('form .primary');
  const notice = $('#notice'), save = $('#save');
  const fields = ['provider', 'model', 'voice', 'language'];
  let zh = sessionStorage.getItem('saycraft-language') === 'zh';
  let view, signedIn = false, busy = false, failed = false;
  const t = (en, cn) => zh ? cn : en;
  const settings = () => Object.fromEntries(fields.map(key => [key, $('#' + key).value]));

  function message(text = '', error = false) {
    notice.textContent = text;
    notice.hidden = !text;
    notice.classList.toggle('error', error);
  }
  function render() {
    const count = view?.devices.length || 0;
    $('article').classList.toggle('done', count > 0);
    $('#state').textContent = busy ? t('Connecting…', '连接中…') : failed ? t('Check connection', '请重新连接')
      : !signedIn ? t('Sign in to pair', '登录后绑定') : count ? t(count + (count === 1 ? ' device paired' : ' devices paired'), '已绑定 ' + count + ' 台设备')
      : t('No devices paired', '尚未绑定设备');
    add.textContent = failed ? t('Reload', '重新加载') : !signedIn ? t('Sign in to Sugarat', '登录 Sugarat')
      : count && $('#devices').hidden ? t('View paired devices', '查看已绑定设备') : t('+ Add device', '＋ 添加设备');
    add.disabled = save.disabled = busy;
    $('#settings').hidden = !view;
    for (const field of fields) $('#' + field).disabled = busy;
    $('#devices').replaceChildren(...(view?.devices || []).map(device => {
      const row = document.createElement('div');
      row.className = 'device';
      const status = document.createElement('span');
      status.textContent = device.online ? t('Online', '在线') : t('Offline', '离线');
      row.append(device.name, status);
      return row;
    }));
  }
  function translate() {
    root.host.lang = zh ? 'zh' : 'en';
    $('#lang').textContent = zh ? 'EN' : '中文';
    code.setAttribute('aria-label', t('Pairing code', '配对码'));
    $('#close').setAttribute('aria-label', t('Close', '关闭'));
    for (const el of root.querySelectorAll('[data-zh]')) {
      el.dataset.en ??= el.textContent;
      el.textContent = zh ? el.dataset.zh : el.dataset.en;
    }
    render();
  }
  function options(field, items, selected) {
    const select = $('#' + field);
    select.replaceChildren(...items.map(i => new Option(i.label, i.id)));
    if (selected != null) select.value = selected;
    select.closest('label').hidden = !items.length;
  }
  function models(selected) {
    options('model', view.providers.find(p => p.key === $('#provider').value).models, selected);
  }
  async function load() {
    const state = await refreshAccount();
    signedIn = state.status === 'signed-in';
    view = signedIn ? await writeBot('saycraft-view', {}) : null;
    $('#devices').hidden = save.hidden = true;
    if (!view) return;
    options('provider', view.providers.map(p => ({ id: p.key, label: p.key })), view.selected.provider);
    models(view.selected.model);
    options('voice', view.voices, view.selected.voice);
    options('language', view.languages, view.selected.language);
  }
  async function run(action) {
    if (busy) return;
    busy = true;
    failed = false;
    message();
    render();
    try {
      await action();
    } catch (error) {
      view = null;
      $('#devices').hidden = true;
      signedIn = error.status !== 401 && error.code !== 'AUTH_REQUIRED';
      failed = signedIn;
      const warning = t('Reload to check the latest device and settings status.', '请重新加载，确认设备与设置的最新状态。');
      message(error.message + (failed ? ' ' + warning : ''), true);
      if (root.host.isConnected) window.scrollTo(0, 0);
    } finally {
      busy = false;
      render();
    }
  }
  async function update(pairCode) {
    const bind = pairCode !== undefined;
    await writeBot(bind ? 'saycraft-bind' : 'saycraft-save', { agentId: view.agentId, settings: settings(), code: pairCode });
    await load();
    message(bind ? t('✓ Device paired. You can start chatting on your badge now.', '✓ 设备绑定成功，可以在徽章上开始聊天造物了。')
      : t('✓ Settings saved.', '✓ 设置已保存。'));
    if (root.host.isConnected) window.scrollTo(0, 0);
  }
  $('#lang').onclick = () => {
    zh = !zh;
    sessionStorage.setItem('saycraft-language', zh ? 'zh' : 'en');
    translate();
  };
  $('#settings').onchange = event => {
    if (event.target.id === 'provider') models();
    const next = settings();
    save.hidden = !fields.some(key => next[key] !== view.selected[key]);
  };
  save.onclick = () => run(() => update());
  add.onclick = () => {
    if (failed) return run(load);
    if (!signedIn) return run(async () => {
      const value = await accountRequest({ action: 'start', returnTo: '/#/pair' });
      const target = new URL(value.authorizeUrl);
      if (target.protocol !== 'https:' || target.username || target.password) throw new Error('Invalid authorization page.');
      if (!signal.aborted) location.assign(target.href);
    });
    if (view.devices.length && $('#devices').hidden) {
      $('#devices').hidden = false;
      render();
      return;
    }
    code.value = '';
    code.oninput();
    dialog.showModal();
  };
  code.oninput = () => {
    code.value = code.value.replace(/\D/g, '');
    root.querySelectorAll('.digits span').forEach((el, i) => {
      el.textContent = code.value[i] || '';
      el.classList.toggle('active', i === code.value.length);
    });
    submit.disabled = code.value.length !== 6;
  };
  $('#close').onclick = () => dialog.close();
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
  $('form').onsubmit = event => {
    event.preventDefault();
    if (submit.disabled || busy) return;
    const digits = code.value;
    code.value = '';
    dialog.close();
    run(() => update(digits));
  };
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); }, { signal });
  window.addEventListener('storage', e => { if (e.key === 'sugarat.account.changed') location.reload(); }, { signal });
  function fitKeyboard() {
    const viewport = window.visualViewport;
    if (!viewport) return;
    dialog.style.setProperty('--keyboard', Math.max(0, innerHeight - viewport.height - viewport.offsetTop) + 'px');
    dialog.style.setProperty('--visible-height', viewport.height + 'px');
  }
  window.visualViewport?.addEventListener('resize', fitKeyboard, { signal });
  fitKeyboard();
  translate();
  run(load);
}
