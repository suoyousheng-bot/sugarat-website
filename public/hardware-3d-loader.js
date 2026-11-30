(() => {
  let current = null;
  function update() {
    const next = document.querySelector('[data-hardware-viewer]');
    if (current === next) return;
    current?.dispatchEvent(new Event('hardware:dispose'));
    current = next;
    if (!next) return;
    import('/assets/hardware/viewer.js?v=3').then(({ mountHardwareViewer }) => {
      if (current === next && next.isConnected) return mountHardwareViewer(next);
    }).catch(() => {
      next.dataset.viewerState = 'fallback';
      const status = next.querySelector('[data-hardware-status]');
      if (status) status.textContent = 'Interactive view is unavailable. Please try reloading.';
    });
  }
  window.addEventListener('bineu:route', update);
  update();
})();
