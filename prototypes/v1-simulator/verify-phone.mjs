import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Buffer } from 'node:buffer';
import sharp from 'sharp';

const firmware = process.argv[2];
const preview = new URL(process.env.SUGARAT_PREVIEW_URL || 'http://127.0.0.1:8791/');
assert.ok(firmware || preview.searchParams.has('play'), 'Pass the Cover v0.2.4 .bin or the public play preview URL');
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.SUGARAT_PLAYWRIGHT || 'playwright');
const browser = await chromium.launch({
  executablePath: process.env.SUGARAT_CHROME,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const output = new URL('./test-output/', import.meta.url);
await mkdir(output, { recursive: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1024 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const shot = (name) => page.screenshot({ path: fileURLToPath(new URL('cover-phone-' + name + '.png', output)) });

try {
  await page.addInitScript(() => {
    const Original = Worker;
    window.badgeFrames = [];
    window.Worker = class extends Original {
      constructor(...options) {
        super(...options);
        this.addEventListener('message', ({ data }) => {
          if (data.bin?.byteLength !== 259205 || new Uint8Array(data.bin)[0] !== 1) return;
          const pixels = new DataView(data.bin);
          window.badgeFrames.push(pixels.getUint16(5 + (180 * 360 + 180) * 2, true));
        });
      }
    };
  });
  await page.goto(preview.href);
  if (firmware) await page.locator('#file').setInputFiles(firmware);
  const waitLog = (value) => page.waitForFunction((match) =>
    document.querySelector('#log').textContent.includes(match), value, { timeout: 60000 });
  await waitLog('SUGARAT_COVER_READY version=0.2.4 photos=1');
  await page.waitForFunction(() => window.badgeFrames.length >= 2);
  await page.locator('[data-open-tool="phone"]').click();
  assert.ok(await page.locator('#phone-network').isHidden());
  assert.match(await page.locator('#phone-status').textContent(), /^Scanning/);
  await page.locator('#tools-close').click();
  await page.locator('#camera-lock').click();
  const screen = await page.locator('#badge').boundingBox();
  const tap = () => page.mouse.click(screen.x + screen.width / 2, screen.y + screen.height / 2, { delay: 230 });
  await tap();
  await page.waitForFunction(() => window.badgeFrames.length >= 3);
  await tap();
  await waitLog('MODE 1 ready=1');
  await shot('hotspot');
  await page.locator('[data-open-tool="phone"]').click();
  const network = page.locator('#phone-network');
  await network.waitFor();
  if (process.env.SUGARAT_TEST_PROTECTED) {
    const lock = page.locator('#phone-network-lock');
    const securityButton = () => page.mouse.click(
      screen.x + screen.width / 2, screen.y + screen.height / 2 + screen.height * .165, { delay: 260 },
    );
    await page.locator('#tools-close').click();
    await securityButton();
    await page.locator('[data-open-tool="phone"]').click();
    await lock.waitFor({ state: 'visible' });
    await network.click();
    await page.locator('#phone-password').waitFor({ state: 'visible' });
    await page.locator('#tools-close').click();
    await securityButton();
    await page.locator('[data-open-tool="phone"]').click();
    await lock.waitFor({ state: 'hidden' });
    await network.waitFor();
  }
  assert.match(await network.textContent(), /^\s*Sugarat-[0-9A-F]{4}\s*$/);
  assert.ok(await page.locator('#phone-network-lock').isHidden());
  assert.ok(await page.locator('#phone-password').isHidden());
  await shot('scan');
  await network.click();
  await page.waitForFunction(() => document.querySelector('#phone-status').textContent.startsWith('Connected to'), null, { timeout: 30000 });
  await shot('connected');
  await page.locator('#phone-open').click();
  const portal = page.frameLocator('#phone-portal');
  await portal.locator('#current-image[src^="blob:"]').waitFor({ timeout: 45000 });
  assert.match(await portal.locator('#count').textContent(), /^1\s*\//);
  assert.match(await page.locator('#phone-back use').getAttribute('href'), /#back$/);
  await shot('gallery');

  const png = await sharp({ create: { width: 360, height: 360, channels: 3, background: '#d000d8' } }).png().toBuffer();
  await portal.locator('#file').setInputFiles({ name: 'magenta.png', mimeType: 'image/png', buffer: Buffer.from(png) });
  await portal.locator('#crop-page').waitFor();
  await portal.locator('#upload').click();
  await portal.locator('#upload-complete').waitFor();
  await page.waitForFunction(() => window.badgeFrames.some(color =>
    (color >> 11) >= 24 && ((color >> 5) & 63) <= 4 && (color & 31) >= 24), null, { timeout: 30000 });
  await waitLog('MODE 0 ready=1');
  await shot('uploaded');
  await page.locator('#phone-back').click();
  assert.ok(await page.locator('#phone-form').isVisible());
  assert.ok(await page.locator('#phone-browser').isHidden());
  await network.waitFor({ state: 'hidden', timeout: 25000 });
  assert.deepEqual(errors, []);
  console.log('Cover v0.2.4: hotspot, management page, JPEG upload, new display frame and hotspot shutdown passed.');
} catch (error) {
  await shot('failure');
  console.error((await page.locator('#log').textContent()).split('\n').slice(-28).join('\n'));
  throw error;
} finally {
  await browser.close();
}
