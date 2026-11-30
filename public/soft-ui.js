/* Progressive visual feedback only; routing, focus, cart and forms remain owned
   by the existing application. Nothing is hidden while waiting for JavaScript. */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let observer;
  let previousPath = '';
  let scrollFrame = 0;
  const imageSources = new WeakMap();
  const animate = (element, className = 'ui-arrive') => {
    element.classList.remove(className);
    requestAnimationFrame(() => {
      if (reduceMotion.matches || !element.isConnected) return;
      element.classList.add(className);
      element.addEventListener('animationend', () => element.classList.remove(className), { once: true });
    });
  };
  const updateHeader = () => {
    scrollFrame = 0;
    document.querySelector('.sa-mast')?.classList.toggle('ui-scrolled', window.scrollY > 16);
  };
  function enhance() {
    observer?.disconnect();
    const path = location.hash.split('?')[0] || '#/';
    const samePage = path === previousPath;
    previousPath = path;
    const main = document.querySelector('#main');
    if (!main) return;
    updateHeader();
    const image = main.querySelector('.bc-main-photo img');
    if (image) imageSources.set(image, image.src);
    if (reduceMotion.matches) return;
    // Query changes keep the existing focus/scroll behavior; only the new result
    // grid fades in, so the opening panel does not restart on every filter.
    if (samePage) {
      const grid = main.querySelector('.bc-grid');
      if (grid) animate(grid, 'ui-results-change');
      return;
    }
    if (!('IntersectionObserver' in window)) return;
    const candidates = main.querySelectorAll('.sa-home>section,.bc-shop-opening,.bc-pdp,.bc-related,.bn-feature,.lb-look,.se>section,.ec-page>section,.si-intro,.si-inbox,.ba-page-intro');
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        animate(entry.target);
        observer.unobserve(entry.target);
      }
    }, { threshold: .06, rootMargin: '0px 0px -24px 0px' });
    candidates.forEach(element => observer.observe(element));
  }
  document.addEventListener('click', event => {
    if (reduceMotion.matches || !(event.target instanceof Element) ||
      !event.target.closest('.bc-thumbnails button,[data-action="variant"]')) return;
    const image = document.querySelector('.bc-main-photo img');
    if (!image) return;
    const source = image.src;
    if (imageSources.get(image) === source) return;
    imageSources.set(image, source);
    const reveal = () => {
      if (image.isConnected && image.src === source && image.naturalWidth > 0) animate(image, 'ui-image-change');
    };
    // Start only after the selected photo is decoded. Repeated selections cannot
    // replay an old photo or leave the current one hidden while the file loads.
    if (image.complete && image.naturalWidth > 0) reveal();
    else if (typeof image.decode === 'function') image.decode().then(reveal, () => {});
    else image.addEventListener('load', reveal, { once: true });
  });
  window.addEventListener('scroll', () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateHeader);
  }, { passive: true });
  reduceMotion.addEventListener('change', () => {
    observer?.disconnect();
    document.querySelectorAll('.ui-arrive,.ui-image-change,.ui-results-change').forEach(element => {
      element.classList.remove('ui-arrive', 'ui-image-change', 'ui-results-change');
    });
    previousPath = '';
    enhance();
  });
  window.addEventListener('bineu:route', enhance);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enhance, { once: true });
  else enhance();
})();
