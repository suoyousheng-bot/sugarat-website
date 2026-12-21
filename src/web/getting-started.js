// Getting-started page: launcher installation, the on-device flow shown with badge screenshots, download codes and USB modes.
// Adapted from the desktop GettingStarted page (ThinkReady hardware-studio).
import { copyPrompt, esc, handoff, launcherPlay } from './community-client.js';
import { latestMacDownload } from './desktop-download.js';
import { openInstaller } from './serial-installer.js';
import { browserNotice, copyInstallLink } from './browser-compatibility.js';
const asset = name => `/assets/developers/guide-${name}.webp`;
// Badge screens in the order a new owner meets them, each with the step it illustrates.
const screens = [
  ['setup', 'Connect to Wi-Fi', 'On your phone, join the Sugarat-XXXX hotspot shown on the badge. Pick your Wi-Fi on the page that opens. If needed, open 192.168.4.1 in your phone’s browser.'],
  ['launcher-home', 'Explore the home screen', 'Check the time, Wi-Fi and battery along the top. Tap a shortcut to open it.'],
  ['launcher-apps', 'Open installed plays', 'Tap App list. Swipe up or down to browse your installed plays, tap one to open it, or swipe right to go home.'],
  ['launcher-market', 'Browse the online market', 'Tap Online market to browse the community honeycomb. Select a play to see its details and install it.'],
  ['launcher-website', 'Visit the official website', 'Tap Official website and scan the QR code with your phone to visit Sugarat.'],
  ['launcher-download', 'Start a download', 'Tap Download code and scan the QR code to find a play. Swipe left or tap the prompt to enter its code.'],
  ['launcher-create', 'Create a play', 'Scan the QR code to open My Plays, where you can build and manage your own firmware plays.'],
];
export function initGettingStarted() {
  const root = document.querySelector('[data-getting-started]'); if (!root) return;
  root.innerHTML = `<section class="guide-hero"><p class="dev-eyebrow">SUGARAT / GETTING STARTED</p><h1>Three steps to put several plays on your round badge.</h1><p>The launcher is the badge’s home program. Install it, connect the badge to Wi-Fi, then add plays with download codes or over USB.</p></section>
<ol class="guide-steps">
<li class="guide-step"><span class="guide-number">Step 1</span><h2>Install the Sugarat launcher</h2><p>Choose a USB installation method for your Sugarat V1 round badge (32 MiB Flash).</p>
<div class="guide-modes">
  <div><h3>Quick flash <em>Recommended</em></h3><p>Use this if your badge already has the Sugarat launcher. Updates just the launcher and keeps your plays, Wi-Fi settings and saved data.</p><div class="dev-actions"><button type="button" class="dev-button guide-primary" data-guide-launcher>Quick flash</button></div></div>
  <div><h3>Full flash</h3><p>Use this to set up a blank badge or start fresh with three included plays. It takes longer and <strong>erases all existing plays, Wi-Fi settings and saved data</strong>.</p><div class="dev-actions"><button type="button" class="dev-button guide-secondary" data-guide-full-flash>Full flash</button></div></div>
</div><p class="guide-error" role="alert" hidden></p>${browserNotice(null)}</li>
<li class="guide-step"><span class="guide-number">Step 2</span><h2>Connect to Wi-Fi and explore the launcher</h2><div class="guide-flow"><div class="guide-screen" role="img" aria-label="">${screens.map(([name]) => `<img src="${asset(name)}" alt="" width="360" height="360" loading="lazy">`).join('')}</div><ol class="guide-screens">${screens.map(([, title, text], index) => `<li><button type="button" data-guide-screen="${index}" aria-pressed="false"><strong>${esc(title)}</strong><span>${esc(text)}</span></button></li>`).join('')}</ol></div></li>
<li class="guide-step"><span class="guide-number">Step 3</span><h2>Install plays with a download code</h2><p>Tap <strong>Download code</strong> on the badge. Scan the QR code to find a play’s six-digit code in the community. Swipe left or tap the prompt on the badge to open the keypad, then enter the code and confirm the download.</p><div class="dev-actions"><a class="dev-button guide-secondary" href="/#/play">Find download codes in the community</a></div></li>
</ol>
<section class="guide-usb"><h2>Two ways to install over USB</h2><p>Choose one under Install on device for any play:</p><div class="guide-modes"><div><h3>Multiple applications <em>Recommended</em></h3><p>Adds the play to the launcher’s app list next to other plays, installing the launcher too when the device has none. Recommended for everyday use.</p></div><div><h3>Single application</h3><p>Installs one play that starts right away, with no launcher or app list. Suits demo units and debugging; it replaces the launcher.</p></div></div></section>
<section class="guide-usb" aria-labelledby="guide-develop-title">
  <span class="guide-number">Optional · Developer tools</span>
  <h2 id="guide-develop-title">Build your own firmware play</h2>
  <p>Have an idea for your round badge? Start with a prompt or use the Sugarat desktop tools.</p>
  <div class="guide-modes">
    <div>
      <h3>Build with an AI Agent</h3>
      <p>Paste the development prompt into Codex, Claude Code or another coding Agent, then describe the play you want to make.</p>
      <div class="dev-actions"><button type="button" class="dev-button guide-primary" data-guide-copy-prompt>Copy development prompt</button></div>
      <p data-guide-copy-status role="status"></p>
      <textarea class="dev-manual-copy" aria-label="Development prompt" readonly hidden></textarea>
    </div>
    <div>
      <h3>Download Sugarat IDE</h3>
      <p>Build and preview firmware plays on an Apple silicon Mac before testing them on your badge.</p>
      <div class="dev-actions"><button type="button" class="dev-button guide-secondary" data-guide-download>Download for Mac</button></div>
      <p data-guide-download-status role="status"></p>
    </div>
  </div>
</section>`;
  const frame = root.querySelector('.guide-screen'), images = [...frame.querySelectorAll('img')], buttons = [...root.querySelectorAll('[data-guide-screen]')];
  const show = index => {
    images.forEach((image, at) => image.toggleAttribute('data-shown', at === index));
    buttons.forEach((button, at) => button.setAttribute('aria-pressed', String(at === index)));
    frame.setAttribute('aria-label', screens[index][1] + ' on the Sugarat badge');
  };
  show(0);
  for (const button of buttons) button.onclick = () => show(Number(button.dataset.guideScreen));
  const copyLink = root.querySelector('[data-copy-install-link]');
  if (copyLink) copyLink.onclick = () => void copyInstallLink(copyLink);
  const copy = root.querySelector('[data-guide-copy-prompt]');
  copy.onclick = () => void copyPrompt(handoff, root.querySelector('[data-guide-copy-status]'), root.querySelector('.dev-manual-copy'));
  const download = root.querySelector('[data-guide-download]'), downloadStatus = root.querySelector('[data-guide-download-status]');
  download.onclick = async () => {
    download.disabled = true;
    downloadStatus.textContent = 'Finding the latest release…';
    try {
      const installer = await latestMacDownload(AbortSignal.timeout(15_000));
      if (!download.isConnected) return;
      downloadStatus.textContent = installer ? `Downloading Sugarat ${installer.version}…` : 'No Apple silicon installer is currently available.';
      if (installer) window.location.assign(installer.url);
    } catch {
      downloadStatus.textContent = 'Could not check for the latest release. Try again.';
    } finally {
      download.disabled = false;
    }
  };
  root.querySelector('[data-guide-full-flash]').onclick = () => openInstaller(null, { fullFlash: true });
  const install = root.querySelector('[data-guide-launcher]'), error = root.querySelector('.guide-error');
  install.onclick = async () => {
    install.disabled = true; error.hidden = true;
    try {
      const launcher = await launcherPlay(AbortSignal.timeout(60000));
      if (root.isConnected) openInstaller(launcher, { launcherOnly: true });
    }
    catch { error.textContent = 'The community launcher could not be loaded. Check the network, then try again.'; error.hidden = false; }
    finally { install.disabled = false; }
  };
}
