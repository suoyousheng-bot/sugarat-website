/* This exhibit uses the original lime sleeve and black wolf. */
(() => {
  const id = 'lime';
  document.getElementById('stage').dataset.variant = id;
  window.WolfSkin = {
    id,
    select(finish) {
      if (finish === id && parent !== window) {
        parent.postMessage({type: 'sugarat:wolf:variant-ready', variant: id}, location.origin);
      }
    }
  };
})();
