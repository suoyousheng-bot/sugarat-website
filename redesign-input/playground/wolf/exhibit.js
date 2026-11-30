const framePath = '/playground/wolf/index.html?finish=lime';

export function mountExhibit(section) {
  const object = section.querySelector('[data-wolf-object]');
  const poster = object.querySelector('button');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const life = new AbortController();
  const options = {signal: life.signal};
  let frame, ready = false, visible = false, userStarted = false;
  let pendingAction, transferFocus, moveTick, pointer, press;

  function send(type, data = {}) {
    frame?.contentWindow?.postMessage({type: 'sugarat:wolf:' + type, ...data}, location.origin);
  }

  function start() {
    if (frame) return;
    frame = document.createElement('iframe');
    frame.title = 'Black Wolf in the lime Sugar At Button';
    frame.tabIndex = -1;
    frame.inert = true;
    frame.src = framePath;
    object.append(frame);
  }

  function activity() {
    if (!ready) return;
    const active = visible && !document.hidden && (!motion.matches || userStarted);
    send('active', {active, shellVisible: active});
    if (active && pendingAction) {
      send('react', {action: pendingAction});
      pendingAction = null;
    }
    if (active && transferFocus) {
      send('focus');
      transferFocus = false;
    }
  }

  function react(action, focus) {
    userStarted = true;
    pendingAction = action;
    transferFocus = focus;
    start();
    const rect = object.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= innerHeight) object.scrollIntoView({block: 'center'});
    activity();
  }

  function showPlayer() {
    const live = ready && !press && (!motion.matches || userStarted);
    object.toggleAttribute('data-ready', live);
    if (!frame) return;
    frame.inert = !live;
    frame.tabIndex = live ? 0 : -1;
  }

  // Keep the first touch on the poster if the live frame finishes loading
  // during the gesture. Replacing its hit target mid-press would lose the hold.
  poster.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    userStarted = true;
    press = {id: event.pointerId, time: performance.now(), x: event.clientX, y: event.clientY};
    poster.setPointerCapture(event.pointerId);
    start();
  }, options);
  poster.addEventListener('pointerup', event => {
    if (!press || event.pointerId !== press.id) return;
    const {time, x, y} = press;
    press = null;
    if (Math.hypot(event.clientX - x, event.clientY - y) < 10) {
      react(performance.now() - time >= 480 ? 'hold' : 'tap', true);
    }
    showPlayer();
  }, options);
  poster.addEventListener('pointercancel', () => { press = null; showPlayer(); }, options);

  section.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button === poster && event.detail === 0) react('tap', true);
    else if (button.dataset.wolfReaction) react(button.dataset.wolfReaction, false);
    showPlayer();
  }, options);

  window.addEventListener('message', event => {
    if (!frame || event.origin !== location.origin || event.source !== frame.contentWindow) return;
    if (event.data?.type !== 'sugarat:wolf:ready') return;
    ready = true;
    if (document.activeElement === poster) transferFocus = true;
    showPlayer();
    activity();
  }, options);

  // One visibility observer starts the original player on approach. A second
  // stops its animation clock and sofa video as soon as the device leaves view.
  const preload = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !document.hidden && !motion.matches) start();
  }, {rootMargin: '120px 0px'});
  const view = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (visible && !document.hidden && !motion.matches) start();
    activity();
  });
  preload.observe(object);
  view.observe(object);

  function syncPreference() {
    showPlayer();
    if (!document.hidden && visible && !motion.matches) start();
    activity();
  }
  motion.addEventListener('change', syncPreference, options);
  document.addEventListener('visibilitychange', syncPreference, options);

  window.addEventListener('pointermove', event => {
    if (!ready || !visible || document.hidden || motion.matches || !event.isPrimary) return;
    pointer = {x: event.clientX, y: event.clientY};
    if (moveTick) return;
    moveTick = requestAnimationFrame(() => {
      moveTick = 0;
      const box = object.getBoundingClientRect();
      const reach = Math.max(100, box.width * .41);
      send('look', {
        x: Math.tanh((pointer.x - box.left - box.width * .5) / reach),
        y: Math.tanh((pointer.y - box.top - box.height * .5) / reach)
      });
    });
  }, {...options, passive: true});

  // Hash routing replaces the Play DOM. Discard all parent-side observers and
  // input listeners when navigating away or re-entering this page via search.
  window.addEventListener('bineu:route', () => {
    if (section.isConnected) return;
    life.abort();
    preload.disconnect();
    view.disconnect();
    cancelAnimationFrame(moveTick);
  }, options);
}
