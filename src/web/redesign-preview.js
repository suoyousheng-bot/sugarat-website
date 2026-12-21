import './redesign-preview.css';
import './personal-plays.css';
import { latestMacDownload } from './desktop-download.js';
import { api, list, card, coverUrl, esc } from './community-client.js';
import { createPlay, developerToolsUrl, handlePlayCardClick, openPlay } from './community-ui.js';
import { accountState, initPlatformAccount, onAccount } from './platform-account.js';
import { highlightsMarkup, mountPlayHighlights } from './play-highlights.js';
import { initGettingStarted } from './getting-started.js';
import { personalMarkup, mountPersonalPlays } from './personal-plays.js';

const device = window.SugarDevice;
window.SugarDevice = {
  ...device,
  render(page, id, query) {
    if (id === 'guide') return '<article class="live-community-main guide-main" data-getting-started></article>';
    return device.render(page, id, query);
  },
  init(main, page, id, query, restoringPosition) {
    if (id === 'guide') return initGettingStarted();
    return device.init(main, page, id, query, restoringPosition);
  },
};

const playId = /^[1-9]\d*$/;
const categories = '<button type="button" data-category="" aria-pressed="true">All</button>';
const collection = '<article class="hp hp-collection redesign-play"><header class="hp-dye-hero"><picture><source media="(max-width: 760px)" srcset="/assets/foldout/original-letter.webp"><img src="/assets/foldout/letter-wide.webp" width="1426" height="800" alt=""></picture><div class="hp-dye-copy"><img class="hp-dye-mark" src="/assets/heart-home/sugarbit.svg" width="140" height="34" alt="Sugar Bit"><h1>Touch &amp; play.</h1><p>Games, music and tiny companions for your Button.</p><div class="hp-dye-actions"><button class="hp-start" type="button" data-show-chart>Explore the chart</button><button class="hp-inline" type="button" data-browse>Browse Sugar Bits</button><a class="hp-inline" href="#/play?section=wolf" data-meet-wolf>Meet Black Wolf</a><a class="hp-start hp-my-plays" href="#/play/mine">My Plays</a></div></div></header>' + highlightsMarkup + '<section class="hp-index hp-wrap" aria-labelledby="hp-library-title"><div class="hp-index-heading"><h2 id="hp-library-title" tabindex="-1">The collection</h2><div class="redesign-play-layout" role="group" aria-label="Collection layout"><button type="button" data-play-layout="covers" aria-pressed="true">Covers</button><button type="button" data-play-layout="list" aria-pressed="false">List</button></div></div><div class="hp-toolbar"><div class="hp-chips" role="group" aria-label="Play categories">' + categories + '</div><label class="hp-search"><span class="sr-only">Search published plays</span><input type="search" placeholder="Search published plays"></label></div><p data-results role="status">Loading published plays…</p><div class="hb-gallery" data-gallery hidden><div class="hb-viewport" data-bubble-viewport role="group" aria-label="Published play covers"><div class="hb-board"></div></div><div class="hb-caption"><div class="hb-credit" aria-live="polite"><h3 data-bubble-name></h3><p data-bubble-line></p></div><div class="hb-zoom" role="group" aria-label="Collection zoom"><button type="button" data-bubble-zoom="-1" aria-label="Zoom out">−</button><output class="sr-only" data-bubble-percent>100%</output><button type="button" data-bubble-zoom="1" aria-label="Zoom in">+</button></div></div></div><div class="redesign-play-links" data-play-links></div><div class="live-community-grid" data-play-list aria-label="Published plays" hidden></div><div class="redesign-play-pagination"><button class="hp-inline" type="button" data-retry hidden>Try again</button><button class="hp-inline" type="button" data-more hidden>More plays</button></div></section><div class="hp-maker-link hp-wrap"><div><h2>Make a Sugar Bit.</h2><p>Publish your own play to the Sugarat community.</p></div><button class="hp-start" type="button" data-create>Create a play</button></div></article>';

let dispose;
let pendingDetail = null;
window.HeartPlay = {
  catalog: [],
  savedWorks: () => [],
  screenPreview: () => '',
  watchSaved: () => {},
  render: (page, id) => id === 'mine' ? personalMarkup() : collection,
  init(main, page, id, query, restoringPosition) {
    dispose?.();
    pendingDetail = null;
    if (id === 'mine') { dispose = mountPersonalPlays(main.querySelector('[data-personal-plays]')); return; }
    const root = main.querySelector('.redesign-play');
    const status = root.querySelector('[data-results]');
    const links = root.querySelector('[data-play-links]');
    const listRoot = root.querySelector('[data-play-list]');
    const layouts = root.querySelector('.redesign-play-layout');
    const layoutButtons = layouts.querySelectorAll('button');
    const galleryRoot = root.querySelector('[data-gallery]');
    const gallery = window.SugarBubbles.mount(galleryRoot);
    const filters = root.querySelector('.hp-chips');
    const search = root.querySelector('input');
    const retry = root.querySelector('[data-retry]');
    const more = root.querySelector('[data-more]');
    const lifetime = new AbortController();
    mountPlayHighlights(root, { signal: lifetime.signal, openPlay });
    let request, timer, category = '', next = 1, items = [];
    const codes = !id && new URLSearchParams(query).get('section') === 'codes';
    let layout = codes ? 'list' : 'covers', hasCovers = false;
    if (codes) {
      root.classList.add('play-codes');
      if (!restoringPosition) {
        // The chart, category chips and web fonts above the results load independently.
        const align = () => {
          if (root.isConnected) status.scrollIntoView({ block: 'start', behavior: 'instant' });
        };
        const observer = new ResizeObserver(align);
        observer.observe(root);
        observer.observe(filters);
        const stop = () => observer.disconnect();
        for (const type of ['pointerdown', 'touchstart', 'wheel', 'keydown']) {
          window.addEventListener(type, stop, { passive: true, once: true, signal: lifetime.signal });
        }
        lifetime.signal.addEventListener('abort', stop, { once: true });
        queueMicrotask(align);
      }
    }
    let retryAppend = false;
    const loadMore = () => {
      if (!more.hidden) void load(true);
    };
    const pagination = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
      if (layout === 'list' && entries.some(entry => entry.isIntersecting)) loadMore();
    }, { rootMargin: '0px 0px 240px 0px' }) : null;

    function updatePagination() {
      pagination?.disconnect();
      if (layout === 'list' && !more.hidden) pagination?.observe(more);
    }

    function updateLayout() {
      for (const button of layoutButtons) {
        button.setAttribute('aria-pressed', String(button.dataset.playLayout === layout));
      }
      galleryRoot.hidden = layout !== 'covers' || !hasCovers;
      links.hidden = layout !== 'covers';
      listRoot.hidden = layout !== 'list' || !items.length;
      updatePagination();
    }

    layouts.addEventListener('click', event => {
      const button = event.target.closest('[data-play-layout]');
      if (!button) return;
      layout = button.dataset.playLayout;
      updateLayout();
    });
    listRoot.addEventListener('click', handlePlayCardClick);
    const refresh = () => {
      clearTimeout(timer);
      void load();
    };
    const unsubscribe = onAccount(refresh);
    dispose = () => {
      clearTimeout(timer);
      request?.abort();
      pagination?.disconnect();
      lifetime.abort();
      unsubscribe();
      gallery.destroy();
    };
    function renderItems(appended) {
      const covers = items.filter(coverUrl);
      hasCovers = covers.length > 0;
      gallery.show(covers.map(play => ({
        id: String(play.id), name: play.title, line: play.summary, image: coverUrl(play),
        href: '#/play/' + play.id, color: '#d8e8e6', downloadCode: play.downloadCode,
      })));
      links.innerHTML = items.filter(play => !coverUrl(play)).map(play => '<a href="#/play/' + play.id + '"><strong>' + esc(play.title) + '</strong><span>' + esc(play.category.name) + ' · ' + esc(play.author.nickname) + ' · v' + esc(play.latestVersion.version) + '</span></a>').join('');
      if (appended) listRoot.insertAdjacentHTML('beforeend', appended.map(play => card(play, true)).join(''));
      else listRoot.replaceChildren();
      updateLayout();
    }
    async function load(append = false) {
      request?.abort();
      request = new AbortController();
      const { signal } = request;
      const requestedPage = append ? next : 1;
      more.hidden = retry.hidden = true;
      pagination?.disconnect();
      if (!append) { items = []; renderItems(); }
      status.textContent = 'Loading published plays…';
      try {
        const result = await list({ page: String(requestedPage), pageSize: '24', categoryId: category, q: search.value.trim() }, signal);
        if (signal.aborted) return;
        const known = new Set(items.map(play => play.id));
        const appended = [];
        for (const play of result.items) {
          if (!play.latestVersion || known.has(play.id)) continue;
          known.add(play.id);
          appended.push(play);
        }
        items.push(...appended);
        next = result.page + 1;
        more.hidden = !result.hasMore;
        renderItems(appended);
        if (!items.length) status.textContent = 'No published plays match this view.';
        else if (codes) status.textContent = 'Enter the 6-digit code on your device to download the play.';
        else status.textContent = items.length + ' published plays shown';
      } catch {
        if (signal.aborted) return;
        status.textContent = append ? 'More plays could not be loaded.' : 'The community could not be loaded.';
        retryAppend = append;
        retry.hidden = false;
      }
    }
    api({ action: 'options' }, lifetime.signal).then(({ categories: options }) => {
      if (!lifetime.signal.aborted) filters.innerHTML = categories + options.filter(option => option.name.trim().toLowerCase() !== 'launcher')
        .map(option => '<button type="button" data-category="' + esc(option.id) + '" aria-pressed="false">' + esc(option.name) + '</button>').join('');
    }).catch(() => {});
    filters.onclick = event => {
      const option = event.target.closest('[data-category]');
      if (!option) return;
      category = option.dataset.category;
      filters.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button === option)));
      refresh();
    };
    search.oninput = () => {
      clearTimeout(timer);
      request?.abort();
      more.hidden = retry.hidden = true;
      pagination?.disconnect();
      timer = setTimeout(refresh, 250);
    };
    retry.onclick = () => void load(retryAppend);
    more.onclick = loadMore;
    root.querySelector('[data-create]').onclick = () => createPlay();
    root.querySelector('[data-meet-wolf]').onclick = event => {
      event.preventDefault();
      history.replaceState(history.state, '', '#/play?section=wolf');
      root.querySelector('#hp-wolf-title').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    if (new URLSearchParams(location.hash.split('?')[1] || '').get('section') === 'wolf') {
      requestAnimationFrame(() => { if (root.isConnected) root.querySelector('#hp-wolf-title').scrollIntoView({ block: 'center' }); });
    }
    root.querySelector('[data-browse]').onclick = () => {
      const heading = root.querySelector('#hp-library-title');
      heading.focus({ preventScroll: true });
      heading.scrollIntoView();
    };
    refresh();
    if (playId.test(id || '')) pendingDetail = id;
    else if (id === 'create') pendingDetail = 'create';
  },
};

window.addEventListener('bineu:route', event => {
  if (event.detail.path === '/my-device/guide') document.title = 'Getting started — Sugar At';
  if (event.detail.page !== 'play') {
    dispose?.();
    dispose = undefined;
  }
  if (event.detail.page === 'play' && pendingDetail) {
    const id = pendingDetail;
    pendingDetail = null;
    if (id === 'create') createPlay();
    else void openPlay(id);
  }
  if (event.detail.page === 'account') {
    const panel = document.createElement('section');
    panel.className = 'redesign-community-account';
    const label = accountState().status === 'signed-in' ? 'Sugarat account ✓' : 'Sign in to Sugarat';
    panel.innerHTML = '<h2>Playground account</h2><p>Sign in to manage your plays and publish firmware.</p><button type="button" class="bc-button" data-platform-signin>' + label + '</button>';
    document.querySelector('#main')?.append(panel);
  }
  if (event.detail.page === 'community') {
    const actions = document.querySelector('.cw-mast .cw-actions');
    if (actions) {
      const link = document.createElement('a');
      link.className = 'cw-link';
      link.href = developerToolsUrl;
      link.textContent = 'Get the IDE for Mac';
      actions.append(link);
      const section = document.createElement('section');
      section.className = 'cw-feature redesign-ide';
      section.id = 'ide-download';
      section.tabIndex = -1;
      section.setAttribute('aria-labelledby', 'redesign-ide-title');
      section.innerHTML = '<div><p>Developer tools</p><h2 id="redesign-ide-title">Sugarat IDE.</h2></div><div><p>Build and preview plays for your round badge on an Apple silicon Mac.</p><button type="button" class="cw-primary">Download for Mac · Apple silicon</button><p role="status"></p></div>';
      actions.closest('.cw-mast').after(section);
      const download = section.querySelector('button');
      const status = section.querySelector('[role="status"]');
      download.onclick = async () => {
        download.disabled = true;
        status.textContent = 'Finding the latest release…';
        try {
          const installer = await latestMacDownload(new AbortController().signal);
          if (!section.isConnected) return;
          status.textContent = installer ? 'Downloading Sugarat ' + installer.version + '…' : 'No installer is currently available.';
          if (installer) location.assign(installer.url);
        } catch {
          status.textContent = 'Could not check for the latest release. Try again.';
        } finally {
          download.disabled = false;
        }
      };
      if (new URLSearchParams(event.detail.query).get('section') === section.id) {
        section.focus({ preventScroll: true });
        section.scrollIntoView({ block: 'start' });
      }
    }
  }
});
async function showStorePolicies() {
  const footer = document.querySelector('.sa-foot-meta');
  if (!footer) return;
  try {
    const response = await fetch('/api/store/policies', { signal: AbortSignal.timeout(16000) });
    if (!response.ok) return;
    const { policies } = await response.json();
    if (!Array.isArray(policies) || !policies.length) return;
    const links = document.createElement('nav');
    links.className = 'redesign-store-policies';
    links.setAttribute('aria-label', 'Shopify store policies');
    for (const policy of policies) {
      const link = document.createElement('a');
      link.href = policy.url;
      link.textContent = policy.title;
      links.append(link);
    }
    const sitePrivacy = footer.querySelector('a[href="#/privacy"]');
    if (sitePrivacy && policies.some(policy => policy.type === 'privacyPolicy')) sitePrivacy.textContent = 'Site Privacy';
    footer.append(links);
  } catch { return; }
}
document.addEventListener('DOMContentLoaded', () => {
  initPlatformAccount({ headerButton: false });
  void showStorePolicies();
}, { once: true });

