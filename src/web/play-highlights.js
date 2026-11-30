import { coverUrl, esc, list } from './community-client.js';
import { rankPublishedPlays } from './play-ranking.js';

export const highlightsMarkup = `
  <section class="hp-chart-section" aria-labelledby="hp-chart-title">
    <div class="hp-record-room hp-wrap">
      <div class="hp-bench" data-live-bench aria-live="polite"><p role="status">Loading published plays…</p></div>
      <div class="hp-chart">
        <div class="hp-chart-head"><h2 id="hp-chart-title" tabindex="-1">Download chart</h2><span>All time</span></div>
        <div class="hp-chart-subhead"><span>Sugar Bit</span><span>Downloads</span></div>
        <div class="hp-chart-body" data-live-chart></div>
        <div class="hp-chart-foot"><p class="hp-chart-note" data-live-chart-note role="status">Loading download counts…</p><button class="hp-chart-more" data-live-chart-more type="button" aria-expanded="false" hidden></button></div>
      </div>
    </div>
  </section>
  <section class="hp-wolf" aria-labelledby="hp-wolf-title" data-wolf-exhibit>
    <div class="hp-wrap hp-wolf-spread">
      <div class="hp-wolf-copy">
        <h2 id="hp-wolf-title" tabindex="-1">Black Wolf</h2>
        <p>Tap for a nibble. Hold for the sofa.</p>
        <div class="hp-wolf-controls" role="group" aria-label="Wolf reactions"><button type="button" data-wolf-reaction="tap">Nibble</button><button type="button" data-wolf-reaction="hold">Lounge</button></div>
        <div class="hp-wolf-firmware"><button class="hp-start" type="button" data-live-wolf hidden>Install on Button</button><p data-live-wolf-version role="status">Checking published firmware…</p></div>
      </div>
      <div class="hp-wolf-object" data-wolf-object><button class="hp-wolf-poster" type="button" aria-label="Play with Black Wolf"><img src="/playground/wolf/poster.webp" width="880" height="880" loading="lazy" decoding="async" alt="Black Wolf inside a lime and cocoa Sugar At Button case"></button></div>
    </div>
  </section>`;

export function mountPlayHighlights(root, { signal, openPlay }) {
  const bench = root.querySelector('[data-live-bench]');
  const chart = root.querySelector('[data-live-chart]');
  const note = root.querySelector('[data-live-chart-note]');
  const more = root.querySelector('[data-live-chart-more]');
  const wolfSection = root.querySelector('[data-wolf-exhibit]');
  const wolfButton = root.querySelector('[data-live-wolf]');
  const wolfVersion = root.querySelector('[data-live-wolf-version]');
  let rows = [], selectedId = null, expanded = false, wolf;
  const alive = () => !signal.aborted && root.isConnected;
  import('/playground/wolf/exhibit.js').then(({ mountExhibit }) => {
    if (alive()) mountExhibit(wolfSection);
  }).catch(() => {
    if (alive()) wolfSection.querySelector('.hp-wolf-poster').setAttribute('aria-label', 'Black Wolf preview');
  });

  function render() {
    const selected = rows.find(row => String(row.play.id) === selectedId) || rows[0];
    if (!selected) {
      bench.innerHTML = '<p>No published plays are available right now.</p>';
      chart.innerHTML = '';
      more.hidden = true;
      return;
    }
    selectedId = String(selected.play.id);
    const play = selected.play, image = coverUrl(play);
    bench.innerHTML = `<div class="hp-instrument"><div class="hp-display"><div class="hp-ring"><button type="button" class="hp-face-trigger" data-live-feature-open aria-label="View ${esc(play.title)}">${image ? `<img src="${esc(image)}" alt="Published app cover for ${esc(play.title)}" width="660" height="660" decoding="async">` : `<span class="hp-cover-unavailable">${esc(play.title)}</span>`}</button></div></div><div class="hp-selection-copy"><p class="hp-folio">${esc(play.category.name)} / ${selected.rank ? 'NO. ' + selected.rank : 'PUBLISHED PLAY'}</p><h2>${esc(play.title)}</h2><p>${esc(play.summary)}</p><div class="hp-rack-actions"><button class="hp-start" type="button" data-live-feature-open>View play<span class="hp-play-glyph" aria-hidden="true"></span></button><a class="hp-inline" href="#/play/${play.id}">Full details</a></div><div class="hp-download-action"><button class="hp-inline" type="button" data-live-feature-open>Install on Button</button><span>v${esc(play.latestVersion.version)}</span></div></div></div>`;
    chart.innerHTML = '<ol class="hp-ranks">' + (expanded ? rows : rows.slice(0, 5)).map(row => `<li><button type="button" data-live-rank="${row.play.id}" aria-pressed="${String(row.play.id) === selectedId}" aria-label="Preview ${esc(row.play.title)}"><span class="hp-position">${row.rank ? String(row.rank).padStart(2, '0') : '—'}</span><strong>${esc(row.play.title)}</strong><span class="hp-count">${row.count === null ? '—' : row.count.toLocaleString('en-US')}</span></button></li>`).join('') + '</ol>';
    chart.classList.toggle('hp-chart-expanded', expanded);
    more.hidden = rows.length <= 5;
    more.textContent = expanded ? 'Show top 5' : 'Show all ' + rows.length;
    more.setAttribute('aria-expanded', String(expanded));
  }

  root.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target) return;
    if (target.hasAttribute('data-live-feature-open') && selectedId) void openPlay(selectedId);
    else if (target.dataset.liveRank) { selectedId = target.dataset.liveRank; render(); }
    else if (target.hasAttribute('data-live-chart-more')) { expanded = !expanded; render(); }
    else if (target.hasAttribute('data-live-wolf') && wolf) void openPlay(String(wolf.id));
    else if (target.hasAttribute('data-live-chart-retry')) void refresh();
    else if (target.hasAttribute('data-show-chart')) root.querySelector('#hp-chart-title').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, { signal });

  async function refresh() {
    note.textContent = 'Loading download counts…';
    try {
      const plays = [];
      for (let page = 1; page <= 100; page++) {
        const result = await list({ page: String(page), pageSize: '24' }, signal);
        if (!alive()) return;
        plays.push(...result.items);
        if (!result.hasMore) break;
        if (page === 100) throw new Error('The catalogue could not be read completely.');
      }
      rows = rankPublishedPlays(plays);
      wolf = rows.find(row => Number(row.play.id) === 45)?.play;
      wolfButton.hidden = !wolf;
      wolfVersion.textContent = wolf ? `v${wolf.latestVersion.version} · Try the preview or install the play.` : 'The interactive preview is available. Firmware is not currently published.';
      note.textContent = 'Community downloads.';
      render();
    } catch {
      if (!alive()) return;
      note.innerHTML = 'Download counts unavailable. <button class="hp-inline" type="button" data-live-chart-retry>Try again</button>';
      wolfVersion.textContent = wolf ? `v${wolf.latestVersion.version}` : 'Could not check published firmware.';
    }
  }
  void refresh();
}
