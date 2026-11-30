// One local test listing backed by a fingerprinted, real application build.
export const radioDemoId = 'local-radio';
export const radioBase = '/assets/firmware/radio-demo/';
export const radioFiles = [
  {
    "name": "sugarat-radio-bootloader.bin",
    "offset": 0,
    "bytes": 20832,
    "sha256": "cedfe3e2c3f84d6a72dd4adab81a94ed68e972b5e5ae551b5c05b216c74e6a67"
  },
  {
    "name": "sugarat-radio-partition-table.bin",
    "offset": 32768,
    "bytes": 3072,
    "sha256": "e8b064efc3ae6db5da285f6393f21876584b0157eeeb86803aa6f4c5e64d1bd0"
  },
  {
    "name": "sugarat-radio-sugarat_radio.bin",
    "offset": 65536,
    "bytes": 3384016,
    "sha256": "53c9271cbb0562f6763642c2b969d61c0eacf608d43b789e9125af3705ec78f7"
  },
  {
    "name": "sugarat-radio-ota_data_initial.bin",
    "offset": 16715776,
    "bytes": 8192,
    "sha256": "7d2c7ac4888bfd75cd5f56e8d61f69595121183afc81556c876732fd3782c62f"
  }
];
const app = radioFiles.find(file => file.offset === 0x10000);
export const radioDemo = {
  id: radioDemoId, demo: true, title: 'Sugarat Radio',
  summary: 'Local test listing · real radio firmware for the Sugarat V1 round badge.',
  author: { nickname: 'Sugarat' }, category: { id: 'music', name: 'Music' },
  compatibleDevices: [{ id: 1, name: 'Sugarat V1 · 32 MiB Flash' }],
  latestVersion: { id: 1, version: '0.1.0' }, downloadCount: 0, heatScore: 0, featured: false,
  coverUrl: radioBase + 'cover.webp', license: 'apache',
  sourceUrl: 'https://github.com/suoyousheng-bot/sugarat-hardware-kit',
  content: '## A real radio build for browser installation tests\nThis is a local test listing, not a published community release. The BIN is the actual Sugarat Radio v0.1.0 application, with matching bootloader, partition table and OTA data. It includes 13 radio skins, Wi-Fi setup and internet radio playback.\n\nThe listing appears only when the community service is unavailable or contains no published plays. It is hidden when real community data is available.\n\nUse single-application installation. This replaces the current firmware and resets device settings. Back up your badge first if needed.' +
    `\n\n## License and notices\nDownload the original [license](${radioBase}LICENSE), [notices](${radioBase}NOTICE), [licensing notes](${radioBase}LICENSING.md) and [trademark notice](${radioBase}TRADEMARK.md).`,
  requirements: 'Sugarat V1 ESP32-S3 round badge with 32 MiB Flash. Desktop Chrome or Edge over HTTPS or localhost, plus a USB data cable. After installation, configure 2.4 GHz Wi-Fi on the badge. This build does not target OJBadge or Waveshare boards.',
  testing: 'Packaged application size, SHA-256, ESP32-S3 image integrity and version checked locally. This exact packaged build has not been flashed through this website or accepted for screen, touch, Wi-Fi or audio operation in this task.',
  publishedVersion: { id: 1, version: '0.1.0', product: { id: 1, name: 'Sugarat round badge' }, hardwareRevision: { id: 1, name: 'Sugarat V1' },
    releaseNotes: 'Temporary local test listing with real firmware. Single application only; not reviewed for multi-application installation.',
    firmware: { filename: app.name, sizeBytes: app.bytes, sha256: app.sha256 } },
};
export function isRadioDemo(play) {
  const release = play?.publishedVersion, file = release?.firmware;
  return play?.id === radioDemoId && play.demo === true && release?.id === 1 && release.version === '0.1.0'
    && release.product?.id === 1 && release.hardwareRevision?.id === 1 && file?.filename === app.name
    && file.sizeBytes === app.bytes && file.sha256 === app.sha256;
}
export function radioDemoPage(query, reason) {
  const text = `${radioDemo.title} radio music 电台 音乐 ${radioDemo.summary}`.toLowerCase();
  const matches = (!query.q || text.includes(query.q.toLowerCase())) && (!query.categoryId || query.categoryId === radioDemo.category.id);
  const page = Number(query.page || 1), pageSize = Number(query.pageSize || 20);
  return { items: matches && page === 1 ? [structuredClone(radioDemo)] : [], total: matches ? 1 : 0, page, pageSize, hasMore: false, demo: true, demoReason: reason };
}
