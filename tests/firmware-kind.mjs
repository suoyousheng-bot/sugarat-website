import test from 'node:test';
import assert from 'node:assert/strict';
import { Buffer } from 'buffer';
import { installerAction, isFullFirmware, isLauncherPlay, playLocation } from '../src/web/firmware-kind.js';
import { validateApplication, sha } from '../src/web/firmware-validation.js';
const play = (id, version = 1) => ({ id, publishedVersion: { id: version } });
test('community full packages require an explicit complete package type', () => {
  for (const firmware_type of ['factory', 'full', 'merged', ' Factory ']) assert.equal(isFullFirmware({ firmware_type }), true);
  for (const firmware_type of ['ota', 'split', 'delta', '', null, undefined, 'unknown']) {
    assert.equal(isFullFirmware({ firmware_type, file_size: 0x1d00000, flash_address: '0x0' }), false);
  }
});
test('idle installer tasks are replaced when either play or version changes; busy jobs keep their actual identity', () => {
  const old = {play:play(1),busy:false};
  assert.equal(installerAction(null,play(2)),'open');
  assert.equal(installerAction(old,play(1)),'show-active');
  assert.equal(installerAction(old,play(2)),'replace');
  assert.equal(installerAction(old,play(1,2)),'replace');
  assert.equal(installerAction({...old,busy:true},play(2)),'show-active');
});
test('launcher records are distinguished from ordinary apps and the selected-play URL follows card selection', () => {
  assert.equal(isLauncherPlay({...play(4),raw:{product_key:'sugarat_launcher'}}),true);
  assert.equal(isLauncherPlay({publishedVersion:{appProject:'SDGOODS_LAUNCHER'}}),true);
  assert.equal(isLauncherPlay({publishedVersion:{appProject:'sugarat_radio'}}),false);
  assert.equal(new URL(playLocation('https://sugarat.vercel.app/playground/community.html?play=21',4)).searchParams.get('play'),'4');
  assert.equal(playLocation('https://sugarat.vercel.app/#/community',4),'https://sugarat.vercel.app/#/community');
});
// A minimal complete ESP32-S3 application image carrying the launcher's project name.
const launcherImage = () => {
  const bytes = Buffer.alloc(352); bytes[0] = 0xe9; bytes[1] = 1; bytes.writeUInt16LE(9, 12); bytes[23] = 1;
  bytes.writeUInt32LE(272, 28); bytes.writeUInt32LE(0xabcd5432, 32); bytes.write('1.1.2', 48); bytes.write('SDGOODS_LAUNCHER', 80);
  let sum = 0xef; for (const value of bytes.subarray(32, 304)) sum ^= value;
  bytes[319] = sum; Buffer.from(sha(bytes.subarray(0, 320)), 'hex').copy(bytes, 320); return new Uint8Array(bytes);
};
test('a launcher image passes validation only when the launcher listing allows it',()=>{
  const bytes=launcherImage();
  const release={version:'1.1.2',firmware:{sizeBytes:bytes.length,sha256:sha(bytes)}};
  assert.throws(()=>validateApplication(bytes,release),error=>error.code==='LAUNCHER_NOT_APPLICATION'&&error.message.includes('not a community application'));
  assert.equal(validateApplication(bytes,release,{allowLauncher:true}).project,'SDGOODS_LAUNCHER');
  const broken=bytes.slice();broken[300]^=1;
  assert.throws(()=>validateApplication(broken,{...release,firmware:{...release.firmware,sha256:sha(broken)}},{allowLauncher:true}),/integrity/);
});
