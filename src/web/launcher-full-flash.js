import { launcherProject } from './firmware-kind.js';
import { md5hex, sha } from './firmware-validation.js';

const starterHash = '1feb550dbce7ccb729e0b04878151d0130639c27e5960c5478cfa2f495dd6d35';
const flashSize = 0x2000000;
const sectorSize = 0x1000;
const launcherOffset = 0x10000;
const launcherEnd = 0x310000;

/** Read the pinned erase-ready layout containing the bootloader and three starter plays. */
export async function loadStarterLayout(signal) {
  const response = await fetch(`/assets/firmware/starter-${starterHash}.bin.gz`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(60000)]),
  });
  if (!response.ok || !response.body) throw new Error('Could not download the starter plays. Check your connection and try again.');
  const reader = response.body.pipeThrough(new DecompressionStream('gzip')).getReader();
  const image = new Uint8Array(flashSize);
  let offset = 0;
  try {
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      if (offset + chunk.value.length > image.length) throw new Error('The starter layout exceeds the badge’s Flash capacity.');
      image.set(chunk.value, offset);
      offset += chunk.value.length;
    }
  } finally {
    await reader.cancel();
    reader.releaseLock();
  }
  if (offset !== image.length || sha(image) !== starterHash) throw new Error('The starter layout failed its SHA-256 integrity check.');
  return image;
}

/** Fill the verified layout with the verified launcher, leaving empty sectors to the chip erase. */
export function prepareFullFlash({ layout, bytes, identity, release }) {
  if (identity.project !== launcherProject || release.product.id !== 1 || release.hardwareRevision.id !== 1 ||
      layout.length !== flashSize || bytes.length > launcherEnd - launcherOffset ||
      layout.subarray(launcherOffset, launcherEnd).some(byte => byte !== 0xff)) {
    throw new Error('The launcher or starter layout is incompatible with this badge.');
  }
  layout.set(bytes, launcherOffset);
  const images = [];
  let start = -1;
  for (let offset = 0; offset <= flashSize; offset += sectorSize) {
    const used = offset < flashSize && layout.subarray(offset, offset + sectorSize).some(byte => byte !== 0xff);
    if (used && start === -1) start = offset;
    if (!used && start !== -1) {
      images.push({ offset: start, data: layout.subarray(start, offset) });
      start = -1;
    }
  }
  return { mode: 'launcher-full', images, size: flashSize, md5: md5hex(layout), launcherRelease: release, startup: identity };
}
