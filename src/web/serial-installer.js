import { isLauncherPlay, launcherUsbOnly, installerAction } from './firmware-kind.js';
import { resetToApplication, restartAndObserve, needsDownloadMode } from './device-startup.js';
import { radioBase, radioFiles, isRadioDemo } from './radio-demo.js';
import { serialCompatibility, browserNotice, copyInstallLink } from './browser-compatibility.js';
import { ESPLoader, Transport } from 'esptool-js';
import { esc, cover, coverUrl, detail, getPackage, latestLauncher, launcherPlay as getLauncherPlay, assertLatestLauncher } from './community-client.js';
import { validateApplication, expectedApplicationVersion } from './firmware-validation.js';
import { prepareInstall, multiCompatible } from './install-plan.js';
import { loadSlotCover } from './slot-cover.js';
import { executeInstallPlan } from './install-execution.js';
import { loadStarterLayout, prepareFullFlash } from './launcher-full-flash.js';
import { readFlashVerified, backupRead } from './flash-reader.js';
let active = null;
export const installPhases = ['downloading', 'checking', 'ready', 'preparing', 'writing', 'verifying', 'starting', 'completed', 'failed'];
const downloadModeSteps = `<ol class="live-boot-steps">
  <li><strong>Unplug the USB cable from the device</strong></li>
  <li><strong>Press and hold BOOT, then release it; the screen shows POWER</strong></li>
  <li><strong>Press BOOT briefly to turn the device on</strong></li>
  <li><strong>Plug the USB cable back in</strong></li>
</ol>`;
const steps = [['downloading', 'Download'], ['checking', 'Check device'], ['preparing', 'Prepare'], ['writing', 'Write'], ['verifying', 'Verify'], ['starting', 'Restart']];
export function openInstaller(play, { launcherOnly = false, fullFlash = false } = {}) {
  const next = installerAction(active, play, fullFlash);
  if (next === 'show-active') { if (!active.dialog.open) active.dialog.showModal(); return; }
  if (next === 'replace') { void active.close().then(() => openInstaller(play, { launcherOnly, fullFlash })); return; }
  const dialog = document.createElement('dialog'); dialog.className = 'live-dialog live-install'; dialog.setAttribute('aria-label', 'Install on device'); document.body.append(dialog);
  const job = { dialog, play, fullFlash, mode: null, phase: 'mode', log: '', transport: null, loader: null, plan: null, written: false, verified: false, busy: false, progress: null, controller: new AbortController() };
  active = job;
  const shortcut = document.createElement('button'); shortcut.className = 'live-install-shortcut'; shortcut.textContent = 'Installation progress'; shortcut.hidden = true;
  document.body.append(shortcut); shortcut.onclick = () => { dialog.showModal(); shortcut.hidden = true; };
  const beforeUnload = event => { if (job.busy) { event.preventDefault(); event.returnValue = ''; } };
  window.addEventListener('beforeunload', beforeUnload);
  dialog.addEventListener('close', () => { if (active === job && job.busy) shortcut.hidden = false; });
  const terminal = { clean() {}, writeLine: value => log(value + '\n'), write: value => log(value) };
  function log(value) { job.log = (job.log + value).slice(-24000); const pre = dialog.querySelector('[data-install-log]'); if (pre) pre.textContent = job.log; }
  function phase(name, progress = null) { job.phase = name; job.progress = progress; render(); }
  function fail(error) { job.error = error.message || String(error); job.downloadMode = !job.written && needsDownloadMode(job.error); log('\n' + job.error + '\n'); phase('failed'); }
  async function release(reset = false) {
    if (job.transport && reset) try { await resetToApplication(job.transport); } catch (error) { log('Reset not confirmed: ' + error.message + '\n'); }
    if (job.transport) try { await job.transport.disconnect(); } catch (error) { log('Port cleanup: ' + error.message + '\n'); }
    job.transport = null; job.loader = null;
    job.releaseLock?.(); job.releaseLock = null;
  }
  async function close() {
    if (job.busy) { dialog.close(); shortcut.hidden = false; return; }
    job.controller.abort(); await release(job.phase === 'ready');
    dialog.close(); dialog.remove(); shortcut.remove(); window.removeEventListener('beforeunload', beforeUnload); if (active === job) active = null;
  }
  dialog.addEventListener('cancel', event => { event.preventDefault(); void close(); });
  const action = (text, key, classes = 'dev-dark', disabled = false) => `<button type="button" class="dev-button ${classes}" data-install-action="${key}" ${disabled ? 'disabled' : ''}>${text}</button>`;
  const supported = () => serialCompatibility().supported;
  const launcherPlay = fullFlash || isLauncherPlay(play);
  function planEffect(plan) {
    if (plan.mode === 'launcher-only') return 'Writes only the launcher application. Installed plays, Wi-Fi and saved data stay on the badge.';
    const from = esc(plan.deviceLauncher), to = esc(plan.launcherVersion);
    if (plan.mode === 'single') return 'This replaces the current firmware, launcher and device settings.';
    if (plan.launcher === 'install_required') return launcherPlay
      ? `Writes the bootloader, the multi-application partition table and Sugarat launcher v${to}, replacing the firmware on the device without migrating it. Existing Wi-Fi settings are kept when the device has them.`
      : `One write installs the bootloader, the multi-application partition table, Sugarat launcher v${to} and this play. The previous firmware is replaced, not migrated; existing Wi-Fi settings are kept when the device has them.`;
    if (plan.launcher === 'update_required') return launcherPlay
      ? `Replaces launcher v${from} with v${to}. Installed plays, Wi-Fi and application data are kept.`
      : `Launcher v${from} cannot update itself, so this write also replaces it with v${to} and installs this play in a free slot. Other plays, Wi-Fi and application data are kept.`;
    return launcherPlay ? `Launcher v${from} is already installed. Writing it again keeps installed plays, Wi-Fi and application data.`
      : 'Keeps the launcher and existing plays and installs this play in a free slot. A previous version of the same play is replaced only after the new image verifies.';
  }
  function render() {
    const release = play?.publishedVersion, buildVersion = release && expectedApplicationVersion(release);
    const versionNote = buildVersion === release?.version ? '' : `<p class="live-install-note">Community release v${esc(release.version)} uses the verified firmware build v${esc(buildVersion)}.</p>`;
    const reviewed = release && multiCompatible(release);
    let body;
    if (!supported() && ['mode', 'connect'].includes(job.phase)) body = `<p class="dev-eyebrow">BROWSER COMPATIBILITY</p><h2>Switch browsers to install.</h2>${browserNotice(fullFlash ? null : play.id)}<p>You can browse plays and download firmware in this browser. No device connection or write has started.</p>${action('Close', 'close', 'dev-border')}`;
    else if (fullFlash && job.phase === 'mode') body = `<h2>Full flash</h2><p>Start fresh with the latest Sugarat launcher and three preinstalled plays: Sugarat Beat, Hamster Wheel and Vinyl Disc.</p><p class="live-install-note"><strong>Full flash erases everything on the badge</strong>, including installed plays, Wi-Fi settings and saved data. It takes longer than Quick flash.</p><div class="dev-actions">${action('Continue to USB connection', 'launcher-full')}</div>`;
    else if (launcherOnly && job.phase === 'mode') body = `<h2>Quick flash</h2><p>Update the existing Sugarat launcher to v${esc(release.version)}. Your plays, Wi-Fi settings and saved data stay on the badge.</p><p>If a play is open, exit to the launcher before connecting over USB.</p>${action('Continue', 'launcher-only')}`;
    else if (launcherPlay && job.phase === 'mode') body = `<p class="dev-eyebrow">SUGARAT LAUNCHER</p><h2>Install the launcher.</h2><p>${esc(play.title)} · v${esc(release.version)}</p><p>${esc(launcherUsbOnly)}</p><p>The launcher keeps installed plays side by side and opens them from its home screen. The connected device is checked before anything is written.</p>${action('Continue', 'multi')}`;
    else if (job.phase === 'mode') body = `<p class="dev-eyebrow">INSTALL THIS PLAY</p><h2>How should it run?</h2><p>${esc(play.title)} · v${esc(release.version)}</p>${versionNote}${isRadioDemo(play) ? '<p class="live-demo-note">Local test listing · real radio firmware. This build is for the Sugarat V1 badge with 32 MiB Flash.</p>' : ''}<div class="live-install-modes"><button class="live-mode" data-install-action="multi" ${reviewed ? '' : 'disabled'}><strong>Multiple applications${reviewed ? ' <em class="live-mode-tag">Recommended</em>' : ''}</strong><span>${reviewed ? "Install into the launcher's app list next to other plays. The launcher is installed too when the device has none." : 'This version has not passed community review and installs only in single mode.'}</span></button><button class="live-mode" data-install-action="single"><strong>Single application</strong><span>Boot straight into this play. Replaces the launcher, other plays and device settings.</span></button></div><p class="dev-fine">Compatibility and available space are checked on the connected device.</p>`;
    else if (job.phase === 'connect') body = `<p class="dev-eyebrow">01 / ENVIRONMENT & CONNECTION</p><h2>${supported() ? 'Connect your badge.' : 'Use a browser with USB serial.'}</h2><ul class="live-checklist"><li>${window.isSecureContext ? '✓' : '×'} Secure page or localhost</li><li>${'serial' in navigator ? '✓' : '×'} Browser Web Serial support</li><li>USB data cable · close other serial tools</li></ul>${!supported() ? '<p>Open this page in desktop Chrome or Edge over HTTPS or localhost. Safari on Mac cannot install firmware through this workflow.</p>' : '<p>Connect your Sugarat badge with a data cable. Select its USB serial port in the browser prompt.</p><details class="live-boot-help"><summary>Connection keeps failing? Use download mode</summary>' + downloadModeSteps + '</details>'}<label class="live-consent"><input type="checkbox" data-board-consent ${job.boardConsent ? 'checked' : ''}> I have the Sugarat V1 round badge with 32 MiB Flash. I agree to reset it for inspection.</label><div class="dev-actions">${action('Connect & inspect', 'connect', 'dev-dark', !supported())}${launcherPlay ? '' : action('Change mode', 'mode', 'dev-border')}</div><p class="dev-fine">No firmware is written during this check.</p>`;
    else if (fullFlash && job.phase === 'ready') body = `<p class="live-connected">● Device checked</p><h2>Ready to erase and install.</h2><p>Sugarat V1 · 32 MiB Flash · ${esc(job.mac)}</p><p>The badge will restart with launcher v${esc(release.version)} and three starter plays. You’ll need to set up Wi-Fi again.</p><label class="live-consent"><input type="checkbox" data-write-consent> I understand that all existing plays, Wi-Fi settings and saved data on this badge will be erased.</label><div class="dev-actions">${action('Erase and install', 'write', 'dev-dark', true)}${action('Back up device first', 'backup', 'dev-border')}</div>`;
    else if (job.phase === 'ready') {
      const plan = job.plan;
      body = `<p class="live-connected">● Device checked</p><h2>Ready to install.</h2><p>${esc(play.title)} · v${esc(release.version)}</p>${versionNote}<dl class="live-metadata"><div><dt>Device</dt><dd>ESP32-S3 · 32 MiB · ${esc(job.mac)}</dd></div><div><dt>Hardware</dt><dd>${esc(release.hardwareRevision.name)} · confirmed by you</dd></div><div><dt>Mode</dt><dd>${launcherOnly ? 'Quick flash' : plan.mode === 'multi' ? 'Multiple applications' : 'Single application'}</dd></div><div><dt>Launcher</dt><dd>${plan.deviceLauncher ? `v${esc(plan.deviceLauncher)} on the device · ${plan.installedApps.length} ${plan.installedApps.length === 1 ? 'play' : 'plays'} installed` : 'No Sugarat launcher on the device'}</dd></div>${plan.slotBytes ? `<div><dt>App space</dt><dd>${(plan.slotBytes / 1048576).toFixed(2)} MiB required · ${(plan.freeBytes / 1048576).toFixed(2)} MiB free before installation</dd></div>` : ''}</dl><p>${planEffect(plan)}</p>${plan.installedApps.length ? `<details><summary>Existing applications (${plan.installedApps.length})</summary><ul>${plan.installedApps.map(name => `<li>${esc(name)}</li>`).join('')}</ul></details>` : ''}<details class="live-write-plan"><summary>Files and write locations</summary><ul>${plan.images.map(file => `<li>${esc(file.name)} · 0x${file.offset.toString(16)} · ${file.data.length.toLocaleString()} bytes</li>`).join('')}</ul></details><label class="live-consent"><input type="checkbox" data-write-consent> I accept the changes above and have saved any backup I need.</label><div class="dev-actions">${action('Install on device', 'write')}${action('Back up device first', 'backup', 'dev-border')}${launcherPlay ? '' : action('Change mode', 'mode', 'dev-border')}</div><details><summary>Author’s testing statement</summary><p class="live-preserve">${esc(play.testing || 'Not provided')}</p></details>`;
    } else if (job.phase === 'completed') body = `<p class="dev-eyebrow">INSTALLATION RESULT</p><h2>${job.started ? 'Firmware started.' : 'Written and verified.'}</h2><p>The firmware bytes have been verified on your device. ${job.started ? `Startup logs confirmed ${esc(job.plan.startup.project)} v${esc(job.plan.startup.version)}.` : 'Application startup was not confirmed. Disconnect and power-cycle the badge if its screen stays black.'}</p><p>${launcherPlay ? 'The launcher home screen should appear on your badge.' : job.mode === 'multi' ? 'Select this play from the launcher on your badge.' : 'Check the screen and controls on your badge.'} Screen, touch, network and audio still need your confirmation.</p><div class="dev-actions">${action('Done', 'close')}${action('Install again', 'mode', 'dev-border')}</div>`;
    else if (job.phase === 'failed' && job.downloadMode) body = `<p class="dev-eyebrow">ONE MORE STEP</p><h2>Put your badge in download mode.</h2><p>The badge did not answer the automatic restart. This can happen while the current app keeps it busy. No firmware was written.</p>${downloadModeSteps}<div class="dev-actions">${action('Connect again', 'reconnect', 'dev-dark', !supported())}${action('Close', 'close', 'dev-border')}</div><p class="dev-fine">Select the badge’s USB serial port in the browser prompt.</p>`;
    else if (job.phase === 'failed') body = `<p class="dev-eyebrow">${job.verified ? 'RESTART NEEDS ATTENTION' : 'INSTALLATION STOPPED'}</p><h2>${job.written ? 'Check your device.' : 'Let’s try that again.'}</h2><p role="alert">${esc(job.error)}</p><p>${job.verified ? 'Written bytes were verified. Restart the badge and check its screen.' : job.written ? 'The write may be incomplete. Keep the badge connected. Re-enter download mode and reinstall before using it.' : 'No firmware write was started.'}</p><div class="dev-actions">${action('Retry connection', 'retry')}${action('Close', 'close', 'dev-border')}</div>`;
    else {
      const titles = { downloading: 'Downloading this release…', checking: 'Inspecting your device…', preparing: 'Preparing the installation…', writing: fullFlash ? 'Erasing and writing badge firmware…' : 'Writing your new play…', verifying: fullFlash ? 'Verifying all 32 MiB of Flash…' : 'Verifying written bytes…', starting: 'Restarting the badge…', backup: 'Reading a full device backup…' };
      body = `<p class="dev-eyebrow">${job.phase === 'backup' ? 'DEVICE BACKUP' : 'INSTALLATION IN PROGRESS'}</p><h2>${titles[job.phase] || 'Preparing…'}</h2><p>${job.phase === 'backup' ? 'Save the downloaded BIN somewhere safe. Keep this tab open and the cable connected.' : 'Keep the USB cable connected. You can minimise this dialog while the operation continues.'}</p><progress ${job.progress === null ? '' : `value="${job.progress}"`} max="100" aria-label="${esc(titles[job.phase] || 'Installation progress')}"></progress><p class="live-progress-value">${job.progress === null ? 'Working…' : Math.floor(job.progress) + '%'}</p><ol class="live-install-steps">${steps.map(([key, name]) => `<li ${key === job.phase ? 'aria-current="step"' : ''}>${name}</li>`).join('')}</ol>${action('Minimise', 'minimise', 'dev-border')}`;
    }
    const summary = fullFlash ? `<div class="live-cover live-cover-square"><div class="live-bezel"><img src="/assets/developers/guide-launcher-home.webp" alt="Sugarat launcher home screen" width="360" height="360"></div></div><h3>Sugarat launcher</h3><p>${release ? 'Release ' + esc(release.version) + ' · ' : ''}Full flash</p>`
      : `${cover(play, true)}<h3>${esc(play.title)}</h3><p>Release ${esc(release.version)}${buildVersion === release.version ? '' : ` · firmware ${esc(buildVersion)}`}</p>`;
    dialog.innerHTML = `<button type="button" class="live-dialog-close" data-install-action="close" aria-label="${job.busy ? 'Minimise installation' : 'Close installation'}">${job.busy ? '−' : '×'}</button><div class="live-install-grid"><aside>${summary}${fullFlash ? '' : `<span class="live-status-tag">${esc(job.phase)}</span>`}</aside><section class="live-install-panel">${body}${job.note ? `<p class="live-install-note" role="status">${esc(job.note)}</p>` : ''}<details class="live-install-logs"><summary>Technical log</summary><pre data-install-log></pre></details></section></div>`;
    dialog.querySelector('[data-install-log]').textContent = job.log;
  }
  async function connect(port) {
    job.busy = true; job.note = ''; job.written = false; job.verified = false; job.started = false; job.resetConfirmed = false;
    try {
      if (navigator.locks) {
        let accept, reject;
        const acquired = new Promise((yes, no) => { accept = yes; reject = no; });
        void navigator.locks.request('sugarat-web-installer', { ifAvailable: true }, lock => {
          if (!lock) { reject(new Error('Another Sugarat browser tab is using the installer.')); return; }
          return new Promise(resolve => { job.releaseLock = resolve; accept(); });
        }).catch(reject);
        await acquired;
      }
      phase('downloading');
      if (fullFlash) {
        play = job.play = await getLauncherPlay(AbortSignal.any([job.controller.signal, AbortSignal.timeout(60000)]));
      } else {
        const current = await detail(play.id, job.controller.signal);
        if (!current.releases?.some(row => row.id === play.publishedVersion.id) && current.publishedVersion?.id !== play.publishedVersion.id) throw new Error('This published release changed. Reopen its details.');
      }
      const bytes = await getPackage(play, job.controller.signal, (received, total) => { job.progress = received * 100 / total; const progress = dialog.querySelector('progress'); if (progress) progress.value = job.progress; const value = dialog.querySelector('.live-progress-value'); if (value) value.textContent = Math.floor(job.progress) + '%'; }, { allowLauncherDownload: launcherPlay });
      const identity = validateApplication(bytes, releaseOf(play), { allowLauncher: launcherPlay });
      const fullPlan = fullFlash && prepareFullFlash({
        layout: await loadStarterLayout(job.controller.signal), bytes, identity, release: releaseOf(play),
      });
      phase('checking');
      job.transport = new Transport(port, true); job.loader = new ESPLoader({ transport: job.transport, baudrate: 115200, terminal, debugLogging: false, serialOptions: { bufferSize: 65536 } });
      await job.loader.main();
      const security = await job.loader.getSecurityInfo();
      const encryptionEnabled = [...security.flashCryptCnt.toString(2)].filter(bit => bit === '1').length % 2 === 1;
      if (job.loader.chip.CHIP_NAME !== 'ESP32-S3' || await job.loader.detectFlashSize() !== '32MB') throw new Error('Device mismatch: this installer requires an ESP32-S3 with 32 MiB Flash.');
      if (security.parsedFlags.SECURE_BOOT_EN || security.parsedFlags.SECURE_DOWNLOAD_ENABLE || encryptionEnabled) throw new Error('Secure Boot or Flash Encryption is enabled. Installation is not supported.');
      if (fullFlash && (!job.loader.IS_STUB || job.loader.secureDownloadMode)) throw new Error('The badge cannot be prepared for a full erase. Re-enter USB download mode and try again.');
      job.mac = await job.loader.chip.readMac(job.loader);
      if (!/^([a-f0-9]{2}:){5}[a-f0-9]{2}$/i.test(job.mac)) throw new Error('Device identity could not be read.');
      job.plan = fullPlan || await prepareInstall({ detail: play, bytes, identity, mode: job.mode,
        read: (offset, count) => readFlashVerified(job.loader, offset, count),
        asset: async name => { const response = await fetch((radioFiles.some(file => file.name === name) ? radioBase : '/assets/firmware/') + name, { signal: job.controller.signal }); if (!response.ok) throw new Error('Platform firmware is unavailable.'); return new Uint8Array(await response.arrayBuffer()); },
        latestLauncher: () => { log('Downloading the newest Sugarat launcher\n'); return latestLauncher(job.controller.signal); },
        slotCover: launcherVersion => loadSlotCover(coverUrl(play), identity.project, {
          signal: job.controller.signal,
          launcherVersion,
          play,
          onUnavailable: error => {
            job.note = 'The play can be installed with the launcher’s default cover.';
            log(`Application cover skipped: ${error.message}\n`);
          },
        }),
      });
      phase('ready');
    } catch (error) { await release(true); fail(error); }
    finally { job.busy = false; render(); }
  }
  async function write() {
    job.busy = true; job.note = '';
    try {
      if (job.plan.launcherRelease && (!launcherPlay || launcherOnly || fullFlash)) await assertLatestLauncher(job.plan.launcherRelease, job.controller.signal);
      await executeInstallPlan({ loader: job.loader, plan: job.plan, mac: job.mac, log, read: (offset, count) => readFlashVerified(job.loader, offset, count),
        event: (name, progress = null) => {
          if (name === 'writing') job.written = true;
          if (job.phase !== name) phase(name, progress);
          else {
            job.progress = progress;
            const bar = dialog.querySelector('progress'); if (bar && progress !== null) bar.value = progress;
            const value = dialog.querySelector('.live-progress-value'); if (value && progress !== null) value.textContent = Math.floor(progress) + '%';
          }
        },
      });
      job.verified = true; phase('starting');
      const startup = await restartAndObserve({ transport: job.transport, identity: job.plan.startup, log });
      job.resetConfirmed = startup.resetSent; job.started = startup.started;
      if (startup.failed) throw new Error('Application startup failed: ' + startup.message);
      if (startup.message) { job.note = startup.message; log(startup.message + '\n'); }
      await release(false); phase('completed');
    } catch (error) { await release(false); fail(error); }
    finally { job.busy = false; render(); }
  }
  async function backup() {
    job.busy = true; job.note = ''; phase('backup', 0);
    try {
      const bytes = await readFlashVerified(job.loader, 0, 0x2000000, { ...backupRead, onProgress: (count, total) => { const progress = dialog.querySelector('progress'); if (progress) progress.value = count * 100 / total; } });
      if (bytes.length !== 0x2000000) throw new Error('The backup is incomplete.');
      const href = URL.createObjectURL(new Blob([bytes])), link = document.createElement('a'); link.href = href; link.download = `sugarat-backup-${job.mac.replaceAll(':', '')}-${new Date().toISOString().slice(0, 10)}.bin`; link.click(); setTimeout(() => URL.revokeObjectURL(href), 60000);
      job.note = 'Full device backup read. Save the downloaded file before installation.'; phase('ready');
    } catch (error) { await release(false); fail(error); }
    finally { job.busy = false; render(); }
  }
  // requestPort is called directly in the user gesture; no timer or network request precedes it.
  function choosePort() {
    job.busy = true;
    navigator.serial.requestPort().then(port => connect(port)).catch(error => { job.busy = false; job.note = error.name === 'NotFoundError' ? 'No port selected. Connect the badge and try again.' : error.message; render(); });
  }
  dialog.addEventListener('click', event => {
    const copyLink = event.target.closest('[data-copy-install-link]');
    if (copyLink) { void copyInstallLink(copyLink); return; }
    const button = event.target.closest('[data-install-action]'); if (!button || button.disabled) return;
    const key = button.dataset.installAction;
    if (key === 'close' || key === 'minimise') { void close(); return; }
    if (job.busy) return;
    if (key === 'single' && !launcherPlay || key === 'multi' || key === 'launcher-only' && launcherOnly || key === 'launcher-full' && fullFlash) { job.mode = key; phase('connect'); }
    if (key === 'mode' || key === 'retry') { job.busy = true; void release(!job.written).then(() => { job.busy = false; job.note = ''; phase(key === 'mode' ? 'mode' : 'connect'); }); }
    if (key === 'connect') {
      if (!supported()) { render(); return; }
      if (!dialog.querySelector('[data-board-consent]')?.checked) { job.note = 'Confirm the board model and reset permission to continue.'; render(); return; }
      job.boardConsent = true; choosePort();
    }
    if (key === 'reconnect' && supported()) choosePort();
    if (key === 'write') { if (!dialog.querySelector('[data-write-consent]')?.checked) { job.note = 'Accept the reviewed installation plan before writing.'; render(); return; } void write(); }
    if (key === 'backup') void backup();
  });
  if (fullFlash) dialog.addEventListener('change', event => {
    if (event.target.matches('[data-write-consent]')) dialog.querySelector('[data-install-action="write"]').disabled = !event.target.checked;
  });
  job.close = close;
  render(); dialog.showModal();
}
const releaseOf = play => play.publishedVersion;
