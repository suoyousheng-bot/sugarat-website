(() => {
  'use strict';

  const launcher = document.querySelector('#support-chat');
  const label = launcher.querySelector('span');
  let api;
  let state = 'idle';

  function openWidget() {
    api.showWidget?.();
    api.maximize();
    launcher.hidden = true;
  }

  launcher.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || state === 'fallback') return;
    event.preventDefault();
    if (state === 'loading') return;
    if (state === 'ready') {
      openWidget();
      return;
    }

    state = 'loading';
    label.textContent = 'Opening chat…';
    const widget = document.createElement('script');
    api = window.Tawk_API = window.Tawk_API || {};
    const timeout = window.setTimeout(useDirectLink, 15000);

    function useDirectLink() {
      window.clearTimeout(timeout);
      state = 'fallback';
      label.textContent = 'Open chat in a new tab';
    }

    api.onLoad = () => {
      window.clearTimeout(timeout);
      if (typeof api.maximize !== 'function') {
        useDirectLink();
        return;
      }
      if (state === 'loading') {
        openWidget();
      } else {
        api.hideWidget?.();
        state = 'ready';
        label.textContent = 'Chat with us';
      }
    };

    widget.src = 'https://embed.tawk.to' + new URL(launcher.href).pathname.replace(/^\/chat/, '');
    widget.async = true;
    widget.crossOrigin = 'anonymous';
    widget.addEventListener('error', useDirectLink, { once: true });
    document.head.append(widget);
  });
})();
