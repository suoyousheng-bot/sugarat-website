import { onAccount } from './platform-account.js';
import { latestMacDownload } from './desktop-download.js';
import { handoff, repository, card, list, copyPrompt, esc } from './community-client.js';
const arrow = '';
export function renderDeveloperPage() {
  return `<article class="dev-page">
    <header class="dev-hero">
      <div class="dev-hero-copy"><p class="dev-eyebrow">SUGARAT FOR DEVELOPERS</p><h1>A little idea.<br>A whole new play.</h1><p>Build for your round badge with Sugarat IDE, or bring the AI Agent you already love.</p><div class="dev-actions"><a class="dev-button dev-cream" href="#ide-download" data-dev-anchor="ide-download">Get the developer tools <span>↓</span></a><button class="dev-button dev-outline" data-copy-hero data-dev-anchor="agent-create">Copy a development prompt ${arrow}</button></div><a class="dev-text-link" href="${repository}" target="_blank" rel="noreferrer">Open-source community on GitHub ${arrow}</a></div>
      <figure class="dev-hero-art"><div class="dev-desktop-frame"><div class="dev-window-bar"><i></i><i></i><i></i><span>Sugarat · Device Studio</span></div><img src="/assets/developers/desktop-pixel-game-en.jpg" width="1440" height="1000" alt="Actual English Sugarat workspace running the Pocket Quest pixel game" fetchpriority="high"></div><figcaption>Sugarat desktop · live pixel-game preview</figcaption></figure>
    </header>
    <section class="dev-section" id="developer-tools"><p class="dev-eyebrow">01 / DEVELOPER TOOLS</p><h2>From your first thought<br>to something you can hold.</h2><div class="dev-tools"><figure class="dev-tools-image"><div class="dev-window-bar"><i></i><i></i><i></i><span>Sugarat IDE</span></div><img src="/assets/developers/desktop-pixel-game-en.jpg" alt="Actual English Sugarat IDE screenshot with a running native pixel-game application" width="1440" height="1000" loading="lazy"><figcaption>Actual English desktop interface running a pixel-game example.</figcaption></figure><div class="dev-feature-list">${[
      ['✧', 'An Agent in your workbench', 'Describe a play. Work with the assistant on code, build diagnostics and your next step.'],
      ['⌘', 'Hardware and environment', 'Choose documented hardware and prepare its development environment.'],
      ['▣', 'See your interface take shape', 'Preview a supported application on the desktop before checking it on your device.'],
      ['↧', 'Build, install and inspect', 'Compile firmware, inspect devices and read serial logs in one workflow.'],
    ].map(([icon, title, text]) => `<div><span aria-hidden="true">${icon}</span><div><h3>${title}</h3><p>${text}</p></div></div>`).join('')}<p class="dev-fine">Desktop previews and physical device validation are separate steps.</p></div></div></section>
    <section class="dev-agent" id="agent-create"><div><p class="dev-eyebrow">02 / BUILD WITH YOUR AGENT</p><h2>Your favourite Agent.<br>Your next creation.</h2><p>Copy the development prompt into Codex, Claude Code or another coding Agent. Then tell it what you want to make.</p><div class="dev-agent-names"><span>Codex</span><span>Claude Code</span><span>Your Agent</span></div></div><div class="dev-prompt-card"><div class="dev-prompt-heading"><label for="dev-idea">What would you like to build?</label><span>DEV KIT main</span></div><textarea id="dev-idea" rows="2" readonly placeholder="A little companion whose expression changes with the time of day…"></textarea><details><summary>Preview the development prompt</summary><p class="dev-prompt-text">${esc(handoff)}</p></details><button class="dev-button dev-blue" data-copy-dev>Copy complete prompt <span aria-hidden="true">⧉</span></button><p class="dev-copy-status" data-copy-status role="status"></p><textarea class="dev-manual-copy" aria-label="Development prompt for manual copying" hidden readonly></textarea></div></section>
    <section class="dev-section dev-community"><div class="dev-section-head"><div><p class="dev-eyebrow">03 / PLAY COMMUNITY</p><h2>Start with a good play.</h2><p>Discover what people are building. Make it yours. Share what comes next.</p></div><a class="dev-text-link" href="/playground/community.html">Explore the play community ${arrow}</a></div><div class="live-featured-grid" data-live-plays aria-busy="true"><p role="status">Loading published plays…</p></div><p class="dev-fine">Published plays, versions and statistics from the Sugarat desktop community.</p></section>
    <div class="dev-bottom"><section class="dev-source" id="open-resources"><p class="dev-eyebrow">04 / OPEN SOURCE</p><h2>Open the code.<br>Make it better.</h2><p>Hardware references, a firmware foundation, UI components and application source.</p><a class="dev-button dev-cream" href="${repository}" target="_blank" rel="noreferrer">Explore on GitHub ${arrow}</a></section><section class="dev-download" id="ide-download"><p class="dev-eyebrow">05 / DOWNLOAD</p><h2>A home for<br>your next idea.</h2><div class="dev-download-title"><img src="/assets/developers/sugarat-icon.png" width="52" height="52" alt=""><div><h3>Sugarat IDE</h3><p>Desktop developer tools</p></div></div><button class="dev-button dev-dark" type="button" data-desktop-download>Download for Mac (Apple Silicon) ↓</button><p class="dev-copy-status" role="status" data-desktop-download-status></p></section></div>
    <div class="dev-journey"><span>Choose your tools</span><b>→</b><span>Describe your idea</span><b>→</b><span>Preview & validate</span><b>→</b><span>Share your play</span></div>
  </article>`;
}
export function initDeveloperPage(container, signal) {
  if (!container.querySelector('.dev-page')) return;
  container.addEventListener('click', event => {
    const anchor = event.target.closest('[data-dev-anchor]');
    if (anchor) { event.preventDefault(); document.getElementById(anchor.dataset.devAnchor)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); }
    if (event.target.closest('[data-copy-dev],[data-copy-hero]')) {
      void copyPrompt(handoff, container.querySelector('[data-copy-status]'), container.querySelector('.dev-manual-copy'));
    }
  }, { signal });
  const download = container.querySelector('[data-desktop-download]');
  const downloadStatus = container.querySelector('[data-desktop-download-status]');
  download.addEventListener('click', async () => {
    download.disabled = true;
    downloadStatus.textContent = 'Finding the latest release…';
    try {
      const installer = await latestMacDownload(signal);
      if (signal.aborted) return;
      if (!installer) {
        downloadStatus.textContent = 'No Apple Silicon installer is available. Check again later.';
        return;
      }
      window.location.assign(installer.url);
      downloadStatus.textContent = 'Download requested for Sugarat ' + installer.version + '.';
    } catch {
      if (!signal.aborted) downloadStatus.textContent = 'Couldn’t check for the latest release. Try again.';
    } finally {
      if (!signal.aborted) download.disabled = false;
    }
  }, { signal });
  const host = container.querySelector('[data-live-plays]');
  async function load() {
    host.setAttribute('aria-busy', 'true');
    try { const page = await list({ pageSize: '3' }, signal); if (!signal.aborted) { host.dataset.count = String(page.items.length); host.innerHTML = page.items.length ? (page.demo ? '<p class="live-demo-note">Community plays are unavailable or empty. Local test listing below uses real radio firmware.</p>' : '') + page.items.map(p => card(p)).join('') : '<p>No published plays yet. Check back soon.</p>'; } }
    catch (error) { if (!signal.aborted) { host.innerHTML = `<div class="live-error"><p>${error.code === 'AUTH_REQUIRED' ? 'This community request requires a Sugarat account.' : 'We couldn’t load the community.'}</p><p>${esc(error.message)}</p>${error.code === 'AUTH_REQUIRED' ? '<button class="dev-button" data-platform-signin>Sign in to Sugarat</button>' : '<button type="button" class="dev-button" data-retry-plays>Try again</button>'}</div>`; host.querySelector('[data-retry-plays]')?.addEventListener('click', load); } }
    finally { if (!signal.aborted) host.setAttribute('aria-busy', 'false'); }
  }
  const unsubscribe = onAccount(() => { if (signal.aborted || !host.isConnected) { unsubscribe(); return; } void load(); });
  signal.addEventListener('abort', unsubscribe, { once: true });
  void load();
}
