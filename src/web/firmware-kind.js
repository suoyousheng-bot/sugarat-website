// Firmware kind controls presentation only. Downloaded image identity remains authoritative.
export const launcherProject = 'SDGOODS_LAUNCHER';
export const launcherUsbOnly = 'The launcher installs only over a USB cable; download codes do not apply. Once installed, it updates itself.';
export function isFullFirmware(row) {
  return ['factory', 'full', 'merged'].includes(String(row?.firmware_type || '').trim().toLowerCase());
}
export function isLauncherPlay(play) {
  return play.publishedVersion?.appProject === launcherProject
    || play.raw?.product_key?.toLowerCase() === 'sugarat_launcher'
    || play.raw?.name === 'Sugarat_Launcher';
}
export function installerAction(active, play, fullFlash = false) {
  if (!active) return 'open';
  if (active.busy) return 'show-active';
  if (fullFlash || active.fullFlash) return fullFlash && active.fullFlash ? 'show-active' : 'replace';
  return String(active.play.id) === String(play.id) && active.play.publishedVersion.id === play.publishedVersion.id ? 'show-active' : 'replace';
}
export function playLocation(currentUrl, playId) {
  const url = new URL(currentUrl);
  if (url.pathname === '/playground/community.html' || url.pathname === '/playground/my-plays.html') url.searchParams.set('play', String(playId));
  return url.href;
}
