/* Secondary controls remain outside the hardware bezel when a player is docked. */
(function () {
  'use strict';
  if (window.parent === window || !document.documentElement.classList.contains('sb-in-device')) return;
  const parentOrigin = location.origin === 'null' ? '*' : location.origin;

  function connect() {
    const controls = Array.from(document.querySelectorAll('[data-sugarbit-control]'));
    const visible = button => !button.closest('[hidden]');
    function publish() {
      const items = controls.filter(visible).map(button => {
        const item = {id: button.dataset.sugarbitControl, label: button.textContent.trim(), disabled: button.disabled};
        if (button.tagName === 'A' && button.hasAttribute('download')) {
          item.file = button.sugarbitDownloadBlob;
          item.href = button.href;
          item.filename = button.download;
        }
        if (button.hasAttribute('aria-pressed')) item.pressed = button.getAttribute('aria-pressed') === 'true';
        return item;
      });
      parent.postMessage({type: 'sugarbit:controls', controls: items}, parentOrigin);
    }
    for (const region of document.querySelectorAll('[data-sb-external]')) {
      new MutationObserver(publish).observe(region, {subtree: true, childList: true, characterData: true,
        attributes: true, attributeFilter: ['hidden', 'disabled', 'aria-pressed', 'href', 'download']});
    }
    window.addEventListener('message', event => {
      if (event.source !== parent || event.origin !== location.origin) return;
      if (event.data?.type === 'sugarbit:get-controls') { publish(); return; }
      if (event.data?.type === 'sugarbit:control') {
        const button = controls.find(control => control.dataset.sugarbitControl === event.data.id);
        if (button && !button.disabled && visible(button)) button.click();
      }
    });
    publish();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', connect, {once: true});
  else connect();
}());
