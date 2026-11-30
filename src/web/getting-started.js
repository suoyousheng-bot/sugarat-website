// Getting-started page: launcher installation, the on-device flow shown with badge screenshots, download codes and USB modes.
// Adapted from the desktop GettingStarted page (ThinkReady hardware-studio).
import { esc, launcherPlay } from './community-client.js';
import { openInstaller } from './serial-installer.js';
import { browserNotice, copyInstallLink } from './browser-compatibility.js';
const asset = name => `/assets/developers/guide-${name}.webp`;
// Badge screens in the order a new owner meets them, each with the step it illustrates.
const screens = [
  ['setup', 'Wi-Fi', 'Join the badge’s Sugarat-XXXX hotspot with your phone and pick your home network on the page that opens. If no page opens, browse to 192.168.4.1.'],
  ['cover', 'Cover', 'Once connected, the badge shows the time with signal and battery at the top.'],
  ['market', 'Apps', 'Tap the upper half of the cover to open the honeycomb; installed plays sit in the middle.'],
  ['detail', 'Details', 'Tap a play to read about it, then Install or Open it.'],
  ['app', 'Play', 'Open switches to the play; Exit in the play’s control center returns to the launcher.'],
];
const screenMs = 2600, reducedMotionScreen = 2;
export function initGettingStarted() {
  const root = document.querySelector('[data-getting-started]'); if (!root) return;
  root.innerHTML = `<section class="guide-hero"><p class="dev-eyebrow">SUGARAT / GETTING STARTED</p><h1>Three steps to put several plays on your round badge.</h1><p>The launcher is the badge’s home program. Install it, connect the badge to Wi-Fi, then add plays with download codes or over USB.</p></section>
<ol class="guide-steps">
<li class="guide-step"><span class="guide-number">Step 1</span><h2>Install the Sugarat launcher</h2><p>The cover shows the time, a tap opens your apps, and the bottom button takes a download code. Once installed, it updates itself.</p><div class="dev-actions"><button type="button" class="dev-button guide-primary" data-guide-launcher>Connect a badge and install the launcher</button></div><p class="guide-error" role="alert" hidden></p>${browserNotice(null)}</li>
<li class="guide-step"><span class="guide-number">Step 2</span><h2>Connect to Wi-Fi, then open the home and app screens</h2><div class="guide-flow"><div class="guide-screen" role="img" aria-label="">${screens.map(([name]) => `<img src="${asset(name)}" alt="" width="360" height="360" loading="lazy">`).join('')}</div><ol class="guide-screens">${screens.map(([, title, text], index) => `<li><button type="button" data-guide-screen="${index}" aria-pressed="false"><strong>${esc(title)}</strong><span>${esc(text)}</span></button></li>`).join('')}</ol></div></li>
<li class="guide-step"><span class="guide-number">Step 3</span><h2>Install plays with a download code</h2><p>Copy a play’s six-digit download code in the community, tap Download code at the bottom of the badge cover and enter it. The badge downloads and installs the play by itself, with no computer.</p><div class="dev-actions"><a class="dev-button guide-secondary" href="/playground/community.html">Find download codes in the community</a></div></li>
</ol>
<section class="guide-usb"><h2>Two ways to install over USB</h2><p>Choose one under Install on device for any play:</p><div class="guide-modes"><div><h3>Multiple applications <em>Recommended</em></h3><p>Adds the play to the launcher’s app list next to other plays, installing the launcher too when the device has none. Recommended for everyday use.</p></div><div><h3>Single application</h3><p>Installs one play that starts right away, with no launcher or app list. Suits demo units and debugging; it replaces the launcher.</p></div></div></section>`;
  const frame = root.querySelector('.guide-screen'), images = [...frame.querySelectorAll('img')], buttons = [...root.querySelectorAll('[data-guide-screen]')];
  let current = 0, timer = null;
  const show = index => {
    current = index;
    images.forEach((image, at) => image.toggleAttribute('data-shown', at === index));
    buttons.forEach((button, at) => button.setAttribute('aria-pressed', String(at === index)));
    frame.setAttribute('aria-label', `${screens[index][1]}: ${screens[index][2]}`);
  };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  show(reduced ? reducedMotionScreen : 0);
  if (!reduced) timer = setInterval(() => { if (!root.isConnected) { clearInterval(timer); return; } show((current + 1) % screens.length); }, screenMs);
  // Choosing a screen stops the rotation on it.
  for (const button of buttons) button.onclick = () => { clearInterval(timer); show(Number(button.dataset.guideScreen)); };
  const copyLink = root.querySelector('[data-copy-install-link]');
  if (copyLink) copyLink.onclick = () => void copyInstallLink(copyLink);
  const install = root.querySelector('[data-guide-launcher]'), error = root.querySelector('.guide-error');
  install.onclick = async () => {
    install.disabled = true; error.hidden = true;
    try {
      const launcher = await launcherPlay(AbortSignal.timeout(60000));
      if (root.isConnected) openInstaller(launcher);
    }
    catch { error.textContent = 'The community launcher could not be loaded. Check the network, then try again.'; error.hidden = false; }
    finally { install.disabled = false; }
  };
}
