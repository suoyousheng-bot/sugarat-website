import { same, md5hex } from './firmware-validation.js';
// Re-inspection is mandatory immediately before writing. The application is
// verified before a new table/journal can make it bootable.
export async function executeInstallPlan({ loader, plan, mac, read = (offset, count) => loader.readFlash(offset, count), event = () => {}, log = () => {} }) {
  event('preparing');
  if (await loader.chip.readMac(loader) !== mac) throw new Error('The connected device changed.');
  for (const captured of plan.observed) if (!same(await read(captured.offset, captured.data.length), captured.data)) throw new Error('The device layout changed. Reconnect and inspect it again.');
  const total = plan.images.reduce((sum, file) => sum + file.data.length, 0); let completed = 0;
  const verify = async file => {
    if ((await loader.flashMd5sum(file.offset, file.data.length)).toLowerCase() !== md5hex(file.data)) throw new Error(`Read-back verification failed: ${file.name}`);
    log(`Verified ${file.name}\n`);
  };
  for (const file of plan.images) {
    event('writing', completed * 100 / total);
    log(`Writing ${file.name} at 0x${file.offset.toString(16)} (${file.data.length} bytes)\n`);
    await loader.writeFlash({ fileArray: [{ data: file.data, address: file.offset }], flashMode: 'keep', flashFreq: 'keep', flashSize: 'keep', eraseAll: false, compress: true,
      calculateMD5Hash: md5hex, reportProgress: (_index, written, count) => event('writing', (completed + file.data.length * written / count) * 100 / total),
    });
    await verify(file);
    completed += file.data.length;
  }
  event('verifying');
  const files = plan.images.filter((file, at, all) => !all.slice(at + 1).some(later => file.offset < later.offset + later.data.length && later.offset < file.offset + file.data.length));
  for (const file of files) await verify(file);
}
