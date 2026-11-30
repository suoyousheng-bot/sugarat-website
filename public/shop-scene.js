/* A single color field follows the currently explored piece. */
(() => {
  'use strict';
  const base = '#b7dcec';
  let cleanup = () => {};
  function setup() {
    cleanup();
    const shop = document.querySelector('.sa-floating-shop');
    document.body.classList.toggle('sa-shop-scene', !!shop);
    const root = document.documentElement;
    root.style.removeProperty('--shop-bg');
    root.style.removeProperty('--shop-ink');
    if (!shop) return;
    const controller = new AbortController();
    const signal = controller.signal;
    let hovered = null, focused = null, touched = null;
    const items = [...shop.querySelectorAll('[data-shop-piece]')];
    function paint() {
      const active = hovered || focused || touched;
      const color = /^#[0-9a-f]{6}$/i.test(active?.dataset.color || '') ? active.dataset.color : base;
      const rgb = color.slice(1).match(/../g).map(v => parseInt(v,16)/255).map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
      const light = .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
      root.style.setProperty('--shop-bg', color);
      root.style.setProperty('--shop-ink', light > .179 ? '#17232d' : '#fffaf3');
      document.body.classList.toggle('sa-shop-dark', light <= .179);
      items.forEach(item => item.classList.toggle('is-exploring', item === active));
    }
    for (const item of items) {
      item.addEventListener('pointerenter', e => { if(e.pointerType === 'touch') return; hovered=item;paint(); },{signal});
      item.addEventListener('pointerleave', () => { hovered=null;paint(); },{signal});
      item.addEventListener('focusin', () => { focused=item;paint(); },{signal});
      item.addEventListener('focusout', e => { if(!item.contains(e.relatedTarget)){focused=null;paint();} },{signal});
      item.addEventListener('pointerdown', e => { if(e.pointerType === 'touch'){touched=item;paint();} },{signal});
    }
    shop.addEventListener('pointerdown',e => {if(!e.target.closest('[data-shop-piece]')){touched=null;paint();}},{signal});
    document.addEventListener('keydown',e => {if(e.key==='Escape'){hovered=focused=touched=null;paint();}},{signal});
    paint();
    cleanup = () => {controller.abort();document.body.classList.remove('sa-shop-dark');};
  }
  window.addEventListener('bineu:route',setup);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',setup,{once:true}); else setup();
})();
