import { say } from './language.mjs';

export function setupDrawers(get) {
  const toolDrawer = get('tools-drawer');
  const cameraDrawer = get('camera-drawer');
  const serialDrawer = get('serial-drawer');
  const catalog = get('tool-catalog');
  const toolToggle = get('tools-toggle');
  const toolPanels = Array.from(document.querySelectorAll('[data-tool-panel]'));
  const pinnedButtons = Array.from(document.querySelectorAll('[data-open-tool]'));
  const addButtons = Array.from(document.querySelectorAll('[data-add-tool]'));
  for (const button of pinnedButtons) button.hidden = false;
  for (const button of addButtons) {
    button.setAttribute('aria-pressed', 'true');
    button.lastElementChild.querySelector('use').setAttribute('href', './icons.svg#minus');
  }
  let toolsTrigger, cameraTrigger, toolId, cameraId;

  function showTools(id, trigger) {
    toolId = id;
    if (trigger) toolsTrigger = trigger;
    const panel = toolPanels.find((item) => item.dataset.toolPanel === id);
    for (const item of toolPanels) item.hidden = item !== panel;
    catalog.hidden = Boolean(panel);
    say(get('tools-title'), panel?.dataset.title ?? '添加调试工具');
    toolDrawer.hidden = false;
    toolToggle.setAttribute('aria-expanded', String(!panel));
    for (const button of pinnedButtons) {
      button.setAttribute('aria-expanded', String(button.dataset.openTool === id));
    }
    (panel ? get('tools-close') : addButtons[0]).focus({ preventScroll: true });
  }

  function closeTools() {
    toolDrawer.hidden = true;
    for (const button of [toolToggle, ...pinnedButtons]) button.setAttribute('aria-expanded', 'false');
    (toolsTrigger?.hidden ? toolToggle : toolsTrigger)?.focus({ preventScroll: true });
  }

  toolToggle.addEventListener('click', () => {
    if (!toolDrawer.hidden && !toolId) closeTools();
    else showTools(undefined, toolToggle);
  });
  get('tools-close').addEventListener('click', closeTools);
  for (const button of addButtons) {
    button.addEventListener('click', () => {
      const id = button.dataset.addTool;
      const pin = pinnedButtons.find((item) => item.dataset.openTool === id);
      pin.hidden = !pin.hidden;
      button.setAttribute('aria-pressed', String(!pin.hidden));
      button.lastElementChild.querySelector('use').setAttribute('href', './icons.svg#' + (pin.hidden ? 'plus' : 'minus'));
    });
  }
  for (const button of pinnedButtons) {
    button.addEventListener('click', () => {
      const id = button.dataset.openTool;
      if (!toolDrawer.hidden && toolId === id) closeTools();
      else showTools(id, button);
    });
  }
  const cameraNames = { angle: '视角', zoom: '缩放' };
  function closeCamera() {
    cameraDrawer.hidden = true;
    cameraTrigger.setAttribute('aria-expanded', 'false');
    cameraTrigger.focus({ preventScroll: true });
  }
  for (const [id, title] of Object.entries(cameraNames)) {
    const button = get(id + '-toggle');
    button.addEventListener('click', () => {
      if (!cameraDrawer.hidden && cameraId === id) return closeCamera();
      cameraTrigger?.setAttribute('aria-expanded', 'false');
      cameraTrigger = button;
      cameraId = id;
      button.setAttribute('aria-expanded', 'true');
      cameraDrawer.hidden = false;
      say(get('camera-title'), title);
      for (const panel of Object.keys(cameraNames)) get(panel + '-panel').hidden = panel !== id;
      get(id).focus({ preventScroll: true });
    });
  }
  get('camera-close').addEventListener('click', closeCamera);

  function showSerial(open) {
    serialDrawer.hidden = !open;
    get('log-toggle').setAttribute('aria-expanded', String(open));
    const log = get('log');
    if (open) log.scrollTop = log.scrollHeight;
    (open ? log : get('log-toggle')).focus({ preventScroll: true });
  }
  get('log-toggle').addEventListener('click', () => showSerial(serialDrawer.hidden));
  get('log-close').addEventListener('click', () => showSerial(false));

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const focused = document.activeElement;
    if (!cameraDrawer.hidden && (cameraDrawer.contains(focused) || cameraTrigger === focused)) closeCamera();
    else if (!serialDrawer.hidden && serialDrawer.contains(focused)) showSerial(false);
    else if (!toolDrawer.hidden) closeTools();
    else if (!cameraDrawer.hidden) closeCamera();
    else if (!serialDrawer.hidden) showSerial(false);
  });
}
