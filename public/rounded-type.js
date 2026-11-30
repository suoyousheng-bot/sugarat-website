/* Native local rounded fonts preserve every character and all embedded media.
   Only standalone directional symbols receive an accessible vector equivalent. */
(() => {
  'use strict';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  function enhanceArrows(root = document) {
    const arrowPaths = {
      '↗': 'M3 13 13 3M4 3h9v9',
      '↖': 'M13 13 3 3M3 12V3h9',
      '→': 'M2 8h12M9 3l5 5-5 5',
      '←': 'M14 8H2M7 3 2 8l5 5'
    };
    for (const element of root.querySelectorAll('span')) {
      if (element.childElementCount || element.dataset.vectorArrow || element.closest('pre,code,textarea,select,[contenteditable="true"]')) continue;
      const arrow = element.textContent.trim();
      if (!arrowPaths[arrow]) continue;
      const alreadyHidden = !!element.closest('[aria-hidden="true"]');
      const svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('viewBox', '0 0 16 16');
      svg.setAttribute('width', '16');
      svg.setAttribute('height', '16');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', arrowPaths[arrow]);
      svg.appendChild(path);
      element.replaceChildren(svg);
      element.classList.add('sa-vector-arrow');
      element.dataset.vectorArrow = arrow;
      if (!alreadyHidden) {
        const readable = document.createElement('sugar-arrow-readable');
        readable.className = 'sr-only';
        readable.textContent = arrow;
        element.appendChild(readable);
      }
    }
  }

  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; enhanceArrows(); });
  }
  function start() {
    enhanceArrows();
    const observer = new MutationObserver(mutations => {
      if (mutations.some(m => Array.from(m.addedNodes).some(n => n.nodeType === 1 && !n.closest?.('.sa-vector-arrow')))) schedule();
    });
    observer.observe(document.body, {childList:true, subtree:true});
  }
  window.addEventListener('bineu:route', schedule);
  window.addEventListener('sugarat:play-render', schedule);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
