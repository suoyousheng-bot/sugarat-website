/* Direct outline rendering of display typography; editable controls keep their native font. */
(() => {
  'use strict';
  const svgNS = 'http://www.w3.org/2000/svg';
  const display = 'h1,h2,h3,h4,.sa-primary a,.sa-menu-grid a,.cs-mast nav a,.pg-header nav a';
  const ignore = 'sugar-letter-run,svg,script,style,template,textarea,select,[contenteditable]:not([contenteditable="false"]),[aria-hidden="true"],.sr-only';
  let atlas;

  function outline(word, tracking, transform) {
    let print = word;
    if (transform === 'uppercase') print = word.toUpperCase();
    else if (transform === 'lowercase') print = word.toLowerCase();
    else if (transform === 'capitalize') print = word.replace(/^\p{L}/u, c => c.toUpperCase());
    const letters = Array.from(print);
    if (letters.some(letter => !Object.hasOwn(atlas.advances, letter))) return document.createTextNode(word);

    const group = document.createElementNS(svgNS, 'g');
    group.setAttribute('transform', 'scale(1,-1)');
    let advance = 0, previous = '';
    for (const letter of letters) {
      if (previous) advance += atlas.kern[previous + letter] || 0;
      const use = document.createElementNS(svgNS, 'use');
      use.setAttribute('href', '#sugar-g' + letter.codePointAt(0).toString(16));
      use.setAttribute('x', advance);
      group.append(use);
      advance += atlas.advances[letter] + tracking;
      previous = letter;
    }
    const ink = document.createElementNS(svgNS, 'svg');
    ink.setAttribute('viewBox', `0 ${-atlas.ascent} ${advance} ${atlas.ascent + atlas.descent}`);
    ink.setAttribute('preserveAspectRatio', 'xMaxYMid meet');
    ink.setAttribute('focusable', 'false');
    ink.setAttribute('aria-hidden', 'true');
    ink.classList.add('sugar-letter-ink');
    ink.style.setProperty('width', (advance / atlas.units) + 'em', 'important');
    ink.append(group);
    const wrapper = document.createElement('sugar-letter-word');
    const text = document.createElement('sugar-native-word');
    const pin = document.createElement('sugar-letter-pin');
    text.textContent = word;
    pin.setAttribute('aria-hidden', 'true');
    pin.append(ink);
    wrapper.append(text, pin);
    return wrapper;
  }

  function typeset(host) {
    if (!host.isConnected || host.closest(ignore)) return;
    const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (/\S/u.test(node.data) && !node.parentElement.closest(ignore)) nodes.push(node);
    }
    for (const node of nodes) {
      const style = getComputedStyle(node.parentElement);
      if (!style.fontFamily.includes('Sugar Rounded Display')) continue;
      const tracking = Math.round((parseFloat(style.letterSpacing) || 0) / parseFloat(style.fontSize) * atlas.units);
      const run = document.createElement('sugar-letter-run');
      for (const part of node.data.split(/(\s+)/u)) {
        if (part) run.append(/\S/u.test(part) ? outline(part, tracking || 0, style.textTransform) : document.createTextNode(part));
      }
      node.replaceWith(run);
    }
  }

  function enhance(root) {
    if (!root?.isConnected || root.closest?.(ignore)) return;
    const heading = root.closest?.(display);
    if (heading) typeset(heading);
    else root.querySelectorAll?.(display).forEach(typeset);
  }

  async function start() {
    if (!document.fonts || !window.MutationObserver) return;
    try {
      const [response, faces] = await Promise.all([
        fetch('/assets/sugar-type/display-alphabet.svg'),
        document.fonts.load('600 24px "Sugar Rounded Display"'),
      ]);
      if (!response.ok || !faces.length) return;
      const source = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
      const defs = source.querySelector('defs');
      if (!defs) return;
      atlas = JSON.parse(source.querySelector('metadata').textContent);
      const embedded = document.createElementNS(svgNS, 'svg');
      embedded.setAttribute('class', 'sugar-letter-defs');
      embedded.setAttribute('aria-hidden', 'true');
      embedded.setAttribute('focusable', 'false');
      embedded.append(document.importNode(defs, true));
      document.body.prepend(embedded);
      enhance(document.body);
      new MutationObserver(records => {
        const roots = new Set();
        for (const record of records) {
          if (record.type === 'characterData') roots.add(record.target.parentElement);
          for (const item of record.addedNodes) roots.add(item.nodeType === 1 ? item : item.parentElement);
        }
        roots.forEach(enhance);
      }).observe(document.body, {subtree: true, childList: true, characterData: true});
    } catch { /* The local variable webfonts render the same letters if the atlas is unavailable. */ }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
