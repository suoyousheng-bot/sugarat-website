import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.SUGARAT_PLAYWRIGHT || 'playwright');
const output = new URL('./test-output/', import.meta.url);
const sample = await readFile(new URL('./runtime/sample.bin', import.meta.url));
const digest = createHash('sha256').update(sample).digest('hex');
await mkdir(output, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.SUGARAT_CHROME,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const origin = process.env.SUGARAT_PREVIEW_URL || 'http://127.0.0.1:8791/';
try {
  const page = await browser.newPage({ viewport: { width: 1250, height: 840 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (entry) => { if (entry.type() === 'error') errors.push(entry.text()); });
  await page.addInitScript(() => {
    const post = Worker.prototype.postMessage;
    window.guestTouches = [];
    Worker.prototype.postMessage = function (message, ...options) {
      if (message.op === 'text') {
        const input = JSON.parse(message.data);
        if (input.t === 'touch') window.guestTouches.push(input);
      }
      return post.call(this, message, ...options);
    };
  });
  await page.goto(origin);
  const serial = () => page.locator('#log').textContent();
  const waitLog = (value) => page.waitForFunction((match) => document.querySelector('#log').textContent.includes(match), value);
  const waitRunning = (project) => page.waitForFunction((expected) => {
    const status = document.querySelector('#state').textContent;
    return status.startsWith(expected + ' ·') && status.endsWith('运行中');
  }, project, { timeout: 60000 });
  const waitFrame = () => page.waitForFunction(() => parseInt(document.querySelector('#frames').textContent) >= 4, null, { timeout: 40000 });
  const shot = (name) => page.screenshot({ path: fileURLToPath(new URL(name + '.png', output)), animations: 'disabled' });
  const tap = async (x, y) => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.waitForTimeout(220);
    await page.mouse.up();
  };
  const drop = (image) => page.evaluate((base64) => {
    const dataTransfer = new DataTransfer();
    const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
    dataTransfer.items.add(new File([bytes], 'zodiac.bin'));
    document.querySelector('#drop').dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer }));
  }, image);

  // 默认英文；本脚本其余断言按中文文案写，所以先切回中文再继续。
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  assert.equal(await page.locator('#drop span').textContent(), 'Load firmware');
  await page.locator('#language').selectOption('zh-CN');
  assert.equal(await page.locator('html').getAttribute('lang'), 'zh-CN');
  const list = page.locator('#firmware-list');
  const defaultId = await list.locator('option').nth(1).getAttribute('value');
  assert.equal(await list.inputValue(), '');
  assert.equal(await list.locator('option').nth(1).textContent(), 'sugarat_race-0.2.1.bin');
  assert.equal(await page.locator('#state').textContent(), '等待固件');
  await list.selectOption(defaultId);
  await waitRunning('sugarat_race');
  await waitFrame();
  assert.match(await page.locator('#state').textContent(), /sugarat_race.*0\.2\.1.*运行中/);
  await shot('firmware-default-race');
  await page.locator('#language').selectOption('en');
  assert.equal(await page.locator('#drop span').textContent(), 'Load firmware');
  assert.match(await page.locator('#state').textContent(), /sugarat_race.*Running/);
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  await page.locator('#language').selectOption('zh-CN');

  await page.evaluate(() => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File(['probe'], 'test.bin'));
    document.querySelector('#badge').dispatchEvent(new DragEvent('dragenter', { bubbles: true, cancelable: true, dataTransfer }));
  });
  assert.ok(await page.locator('#receive-overlay').isVisible());
  await shot('simulator-file-drag');
  await page.evaluate(() => document.documentElement.dispatchEvent(
    new DragEvent('dragleave', { bubbles: true, clientX: 0, clientY: 0 })));
  assert.ok(!await page.locator('#receive-overlay').isVisible());

  await drop(sample.toString('base64'));
  await waitFrame();
  await waitLog('zodiac: panel stream ready');
  assert.match(await page.locator('#state').textContent(), /sugarat_zodiac.*0\.1\.1.*运行中/);
  assert.match(await serial(), /ESP-ROM:esp32s3/);
  assert.equal(await list.inputValue(), digest);
  assert.equal(await list.locator('option').count(), 3);
  assert.equal(await list.locator('option:checked').textContent(), 'zodiac.bin');
  await shot('firmware-imported');
  await shot('zodiac-boot');
  await page.locator('#tools-toggle').click();
  const tiltChoice = page.locator('[data-add-tool="motion"]');
  assert.equal(await page.locator('#tools-title').textContent(), '添加调试工具');
  assert.ok(!await page.locator('#tilt-thumb').isVisible());
  assert.equal(await tiltChoice.locator('use').last().getAttribute('href'), './icons.svg#minus');
  assert.ok(await page.locator('[data-open-tool="motion"]').isVisible());
  await tiltChoice.click();
  assert.equal(await tiltChoice.locator('use').last().getAttribute('href'), './icons.svg#plus');
  assert.ok(!await page.locator('[data-open-tool="motion"]').isVisible());
  await tiltChoice.click();
  await page.locator('#tools-close').click();
  await page.locator('[data-open-tool="motion"]').click();
  assert.ok(await page.locator('#tilt-thumb').isVisible());
  await page.locator('#zoom-toggle').click();
  await page.locator('#zoom-in').click();
  assert.equal(await page.locator('#zoom-value').textContent(), '105%');
  await page.locator('#zoom-reset').click();
  await shot('simulator-drawers');
  await page.locator('#camera-close').click();
  await page.locator('#tools-close').click();

  const canvas = await page.locator('#badge').boundingBox();
  const centerX = canvas.x + canvas.width / 2;
  const centerY = canvas.y + canvas.height / 2;
  const offset = (value) => value * canvas.height / 530;
  const drag = async (fromX, toX, y, delay = 0) => {
    await page.mouse.move(fromX, y);
    await page.mouse.down();
    if (delay) await page.waitForTimeout(240);
    for (let step = 1; step <= 20; step++) {
      await page.mouse.move(fromX + (toX - fromX) * step / 20, y);
      if (delay) await page.waitForTimeout(delay);
    }
    if (delay) await page.waitForTimeout(260);
    await page.mouse.up();
  };

  await page.mouse.move(centerX, centerY);
  assert.ok(await page.locator('#touch-hint').isVisible());
  assert.match(await page.locator('#touch-hint').textContent(), /锁定视角/);
  await page.mouse.wheel(0, -85);
  await page.waitForFunction(() => document.querySelector('#zoom-value').textContent === '110%');
  await page.mouse.wheel(0, 85);
  await page.waitForFunction(() => document.querySelector('#zoom-value').textContent === '100%');
  await drag(centerX, centerX + offset(130), centerY);
  assert.notEqual(await page.locator('#angle-value').textContent(), '−12°');
  assert.equal(await page.evaluate(() => window.guestTouches.length), 0);
  await page.locator('#angle-toggle').click();
  const angleInput = page.locator('#angle');
  await angleInput.fill('-12');
  await page.locator('#camera-close').click();
  await page.locator('#camera-lock').click();
  await page.mouse.move(centerX, centerY);
  assert.ok(!await page.locator('#touch-hint').isVisible());
  await page.mouse.click(centerX + offset(134), centerY + offset(9));
  await page.waitForTimeout(850);
  await shot('zodiac-tap');
  await page.mouse.click(centerX, centerY);
  await waitLog('saved sign=3');
  assert.match(await serial(), /saved sign=3 lang=\d \(ESP_OK\)/);

  // Firmware keeps the saved animation visible for 1.3 emulated seconds.
  await page.waitForTimeout(8000);
  await shot('zodiac-face-before-hold');
  await page.mouse.move(centerX, centerY);
  await page.mouse.down();
  // The one-second threshold is measured in emulated time.
  await page.waitForTimeout(9500);
  await page.mouse.up();
  await shot('zodiac-picker-after-hold');
  await tap(centerX, centerY);
  await page.waitForFunction(() => (document.querySelector('#log').textContent.match(/saved sign=/g) ?? []).length >= 2,
    null, { timeout: 18000 });

  await page.locator('#restart').click();
  await waitFrame();
  await waitLog('zodiac: sign=0');
  const lockedAngle = await page.locator('#angle-value').textContent();
  const initialInputs = await page.evaluate(() => window.guestTouches.length);
  await drag(centerX + offset(105), centerX - offset(110), centerY, 55);
  assert.equal(await page.locator('#angle-value').textContent(), lockedAngle);
  assert.ok(await page.evaluate((before) => window.guestTouches.length > before + 3, initialInputs));
  await page.waitForTimeout(850);
  await shot('zodiac-swipe');
  await tap(centerX, centerY);
  await waitLog('saved sign=');
  const swipeSign = Number((await serial()).match(/saved sign=(\d+) lang=\d \(ESP_OK\)/)?.[1]);
  assert.ok(swipeSign > 0 && swipeSign < 12 && swipeSign !== 3, 'Swipe should select another sign before the center tap');

  await page.locator('#stop').click();
  assert.equal(await page.locator('#state').textContent(), '已停止');
  await drop('AA==');
  await page.waitForFunction(() => document.querySelector('#state').hasAttribute('data-error'));
  assert.match(await page.locator('#state').textContent(), /ESP32-S3 应用/);
  assert.equal(await list.locator('option').count(), 3);
  await list.selectOption(defaultId);
  await waitRunning('sugarat_race');
  await waitFrame();
  assert.match(await page.locator('#state').textContent(), /sugarat_race.*运行中/);
  await list.selectOption(digest);
  await waitRunning('sugarat_zodiac');
  await waitFrame();
  await waitLog('zodiac: panel stream ready');
  // Reloading keeps the library available and waits for another explicit selection.
  await page.reload();
  await list.locator('option', { hasText: 'zodiac.bin' }).waitFor({ state: 'attached' });
  assert.equal(await list.inputValue(), '');
  assert.equal(await page.locator('#state').textContent(), '等待固件');
  assert.equal(await list.locator('option').count(), 3);
  await list.selectOption(digest);
  await waitRunning('sugarat_zodiac');
  await waitFrame();
  await waitLog('zodiac: panel stream ready');
  await list.selectOption(defaultId);
  await waitRunning('sugarat_race');
  await waitFrame();
  assert.match(await page.locator('#state').textContent(), /sugarat_race.*运行中/);
  assert.deepEqual(errors, []);
  await page.locator('#log-toggle').click();
  assert.ok(await page.locator('#log').isVisible());
  await page.locator('#log-close').click();
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 1, hasTouch: true });
  await mobile.goto(origin);
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth), 390);
  await mobile.screenshot({ path: fileURLToPath(new URL('simulator-mobile.png', output)) });
  await mobile.close();
  const result = { bilingual: true, fileDragFeedback: true, lockedShortClickAndLongPress: true, cameraDrag: true, wheelZoom: true, cameraLockTouch: true, toolDrawers: true, sha256: digest, dragAndDrop: true, lcd: [360, 360], tapSavedSign: 3,
    swipeSavedSign: swipeSign, uart0: true, restart: true, stop: true, invalidImageRejected: true, manualStartOnly: true, builtInRace: true, cachedFirmwareAfterReload: true, switchBetweenFirmware: true };
  await writeFile(new URL('verification.json', output), JSON.stringify(result, null, 2) + '\n');
  console.log(result);
} finally {
  await browser.close();
}
