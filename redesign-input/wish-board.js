(function () {
  'use strict';
  const endpoint = '/api/community/wishes';
  const make = '#/wish';
  const board = make + '?board=1';
  const project = '#/community/cocoa-blush';
  const keyPrefix = 'sugarat.wish.control.';
  const memory = new Map();
  const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
  const esc = value => String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const link = id => make + '?id=' + encodeURIComponent(id);
  const publicMode = query => {
    const p = new URLSearchParams(query);
    return p.has('id') || p.get('board') === '1';
  };
  function remember(id, key) {
    memory.set(id,key);
    try { localStorage.setItem(keyPrefix+id,key); return true; } catch { return false; }
  }
  function removalKey(id) {
    if (memory.has(id)) return memory.get(id);
    try { return localStorage.getItem(keyPrefix+id); } catch { return null; }
  }
  function render(query) {
    const detail = new URLSearchParams(query).has('id');
    return `<section class="si-page si-board${detail ? ' si-board-detail-page' : ''}" aria-label="Community wish board">
      <header class="si-intro">${detail ? `<a class="si-back" href="${board}">All community wishes</a>` : ''}
      <h1 data-wish-heading>${detail ? 'Community wish.' : 'Wish board.'}</h1>
      ${detail ? '<p data-wish-byline hidden></p>' : '<p>Ideas their authors have opened to other makers. Pick a wish to see what someone has in mind.</p>'}
      <div class="si-board-nav"><a href="${make}">Make a wish</a><a href="#/community">Community</a></div></header>
      <div class="si-board-content" data-wish-board><p aria-live="polite">Loading ${detail ? 'wish' : 'wishes'}…</p></div></section>`;
  }
  async function request(url, options={}) {
    const res = await fetch(url,{cache:'no-store', signal:AbortSignal.timeout(10000), ...options});
    if (!res.ok) {
      const error = new Error('The board could not be reached.');
      error.status = res.status;
      throw error;
    }
    return res.json();
  }
  function wishMeta(wish) {
    return `<p class="si-wish-meta">${esc(wish.kind)}${wish.name ? ' · ' + esc(wish.name) : ''}</p>`;
  }
  function renderItem(wish) {
    const title = '<h2><a href="'+link(wish.id)+'">'+esc(wish.title)+'</a></h2>';
    return `<li>${wishMeta(wish)}${title}<p class="si-excerpt">${esc(wish.description)}</p></li>`;
  }
  function sourceLink(source) {
    if (source === 'cocoa-corsage') return '<a href="'+project+'">Cocoa &amp; Blush</a>';
    if (uuid.test(source)) return '<a href="/playground/projects.html?id='+source+'">the original community project</a>';
    return '';
  }
  function renderDetail(wish) {
    const params = new URLSearchParams({wishId:wish.id});
    const base = '/playground/projects.html?' + params.toString();
    const remove = removalKey(wish.id) ? '<button type="button" class="si-secondary" data-wish-remove>Withdraw my wish</button>' : '';
    return `<article class="si-wish-detail"><p class="si-full-text">${esc(wish.description)}</p>
      ${sourceLink(wish.fromProject) ? `<p>Inspired by ${sourceLink(wish.fromProject)}.</p>` : ''}
      <div class="si-board-nav"><a class="si-primary-link" href="${base}#submit">Share a project for this wish</a><a href="${base}#browse">View project responses</a></div>
      ${remove}</article>`;
  }
  function init(query) {
    const host = document.querySelector('[data-wish-board]');
    if (!host || host.dataset.ready) return;
    host.dataset.ready = 'yes';
    const params = new URLSearchParams(query), detail = params.has('id'), id = params.get('id');
    let cursor = '', busy = false, entries = [];
    async function load() {
      if (busy) return;
      busy = true;
      const more = host.querySelector('[data-wish-more]');
      if (more) more.disabled = true;
      host.setAttribute('aria-busy','true');
      try {
        if (detail && !uuid.test(id)) throw Object.assign(new Error('Missing'),{status:404});
        const data = await request(detail ? endpoint+'/'+id : endpoint+(cursor ? '?cursor='+encodeURIComponent(cursor) : ''));
        if (!host.isConnected) return;
        if (detail) {
          const section = host.closest('.si-board');
          section.querySelector('[data-wish-heading]').textContent = data.wish.title;
          const byline = section.querySelector('[data-wish-byline]');
          byline.textContent = [data.wish.kind, data.wish.name].filter(Boolean).join(' · ');
          byline.hidden=false;
          document.title=data.wish.title+' — Sugar At';
          host.innerHTML = renderDetail(data.wish);
        } else {
          const previous = entries.length;
          entries.push(...data.entries);
          cursor = data.nextCursor;
          host.innerHTML = entries.length ? `<ul class="si-wish-list">${entries.map(renderItem).join('')}</ul>${cursor ? '<button type="button" data-wish-more class="si-secondary">More wishes</button>' : ''}` :
            `<div class="si-wish-detail"><h2>What would you make?</h2><p>The board is open for its first public wish.</p><a href="${make}">Write a wish</a></div>`;
          if (previous && entries.length>previous) host.querySelectorAll('.si-wish-list h2 a')[previous]?.focus();
        }
      } catch (error) {
        if (!host.isConnected) return;
        const retained = entries.length ? '<ul class="si-wish-list">'+entries.map(renderItem).join('')+'</ul>' : '';
        host.innerHTML = retained + (detail && error.status===404 ? `<p role="status">This wish is no longer on the board.</p><a href="${board}">Browse wishes</a>` :
          '<p role="status">The wish board could not be loaded.</p><button type="button" class="si-secondary" data-wish-more>Try again</button>');
      } finally {busy=false; host.setAttribute('aria-busy','false');}
    }
    host.addEventListener('click', async event => {
      const button = event.target.closest('button');
      if (!button || busy) return;
      if (button.hasAttribute('data-wish-more')) {load();return;}
      if (!detail || !uuid.test(id) || !removalKey(id)) return;
      if (button.hasAttribute('data-wish-remove')) {
        button.hidden=true;
        button.insertAdjacentHTML('afterend','<div data-wish-confirm><p>Remove the title, text and alias from the public board?</p><div class="si-actions"><button class="si-submit" data-wish-yes type="button">Withdraw wish</button><button class="si-secondary" data-wish-no type="button">Keep wish</button></div><p role="status"></p></div>');
        host.querySelector('[data-wish-no]').focus();
      } else if (button.hasAttribute('data-wish-no')) {
        host.querySelector('[data-wish-confirm]').remove();
        const original = host.querySelector('[data-wish-remove]'); original.hidden=false;original.focus();
      } else if (button.hasAttribute('data-wish-yes')) {
        busy=true;button.disabled=true;
        try {
          const res = await request(endpoint+'/'+id+'/remove',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ownerToken:removalKey(id)})});
          if (!res.removed) throw new Error('Not confirmed');
          memory.delete(id);
          try {localStorage.removeItem(keyPrefix+id);} catch {}
          if (host.isConnected) {
            const section = host.closest('.si-board');
            section.querySelector('[data-wish-heading]').textContent='Wish withdrawn.';
            section.querySelector('[data-wish-byline]').textContent='';
            section.querySelector('[data-wish-byline]').hidden=true;
            document.title='Wish withdrawn — Sugar At';
            host.innerHTML = `<p role="status" tabindex="-1">Your wish has been withdrawn.</p><a href="${board}">Back to the wish board</a>`;
            host.querySelector('[role="status"]').focus();
          }
        } catch {if (host.isConnected) host.querySelector('[data-wish-confirm] [role="status"]').textContent='Withdrawal could not be confirmed. Try again.';}
        finally {busy=false;button.disabled=false;}
      }
    });
    load();
  }
  window.SugarWishBoard={publicMode, render, init, remember, link, sourceLink, board, project, endpoint};
})();
