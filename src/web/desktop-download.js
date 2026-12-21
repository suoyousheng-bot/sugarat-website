/** Read the Apple Silicon installer published in the website's release manifest. */
// The second root covers manifests written before the release repository moved to deotamade; GitHub redirects it.
const releaseRoots = [
  'https://github.com/deotamade/sugarat-releases/releases/download/',
  'https://github.com/suoyousheng-bot/sugarat-releases/releases/download/',
];
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-rc(?:\.(?:0|[1-9]\d*))+)?$/;

/**
 * Read the installer selected for the public download page.
 * @param {AbortSignal} signal Cancels lookup when the developer page closes.
 * @returns {Promise<{version: string, url: string} | null>} Null when the manifest explicitly has no installer.
 */
export async function latestMacDownload(signal) {
  const response = await fetch('/downloads/desktop.json', {
    credentials: 'omit',
    signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]),
  });
  if (!response.ok) throw new Error('Desktop release manifest lookup failed');

  const release = await response.json();
  if (release === null) return null;
  const { version, macArm64Url } = release;
  if (typeof version !== 'string' || !versionPattern.test(version)
    || !releaseRoots.some(root => macArm64Url === `${root}v${version}/Sugarat-${version}-mac-arm64.dmg`)) {
    throw new Error('Invalid desktop release manifest');
  }
  return { version, url: macArm64Url };
}
