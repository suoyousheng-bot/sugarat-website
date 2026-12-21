const utf8 = new TextEncoder();
const storageKey = 'sugarat-v1-simulator.wifi';
export const defaultWifi = { ssid: 'Sugarat Lab', password: '', shared: false, internet: false };

export function wifiSettings(ssid, password) {
  if (!ssid.trim() || utf8.encode(ssid).length > 32 || /[,\x00-\x1f\x7f]/.test(ssid)) {
    throw new Error('热点名称需为 1–32 字节，且不能包含逗号或控制字符');
  }
  if (password && (!/^[\x20-\x7e]{8,63}$/.test(password) || password.includes(','))) {
    throw new Error('虚拟热点密码需为 8–63 个字符，且不能包含逗号');
  }
  return { ssid, password };
}

export function savedWifi() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved) return { ...wifiSettings(saved.ssid, saved.password), shared: saved.shared !== false, internet: saved.internet === true };
  } catch {
    // Missing or stale settings must never block a normal boot.
  }
  return { ...defaultWifi };
}

export function saveWifi(settings) {
  localStorage.setItem(storageKey, JSON.stringify(settings));
}

export function clearWifi() {
  localStorage.removeItem(storageKey);
}

export function accessPointSpec({ ssid, password }) {
  return 'ssid=' + ssid + ',chan=6' + (password ? ',psk=' + password : '');
}

// ESP-IDF NVS initializes CRC32 with 0xffffffff (zlib convention).
function nvsCrc(...inputs) {
  let crc = 0;
  for (const bytes of inputs) {
    for (const byte of bytes) {
      crc ^= byte;
      for (let b = 0; b < 8; b++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** Build the factory NVS page with the same sugarat_wifi/station blob as the launcher. */
export function sharedNvs({ ssid, password }) {
  const page = new Uint8Array(4096).fill(0xff);
  const header = new DataView(page.buffer);
  header.setUint32(0, 0xfffffffe, true);
  header.setUint32(4, 0, true);
  page[8] = 0xfe;
  header.setUint32(28, nvsCrc(page.subarray(4, 28)), true);

  // ESP-IDF 5.5.4 ABI, checked against the Sugarat Agent ELF:
  // saved_config_t is u32 version + wifi_config_t (184 bytes).
  const value = new Uint8Array(188);
  const station = new DataView(value.buffer);
  station.setUint32(0, 1, true);
  value.set(utf8.encode(ssid), 4);
  value.set(utf8.encode(password), 36);
  station.setUint32(0x7c, password ? 3 : 0, true); // threshold.authmode: WPA2_PSK / OPEN
  value[0x84] = 1; // pmf_cfg.capable

  let entry = 0;
  function record(bytes, span = 1) {
    page.set(bytes, 64 + 32 * entry);
    for (let i = 0; i < span; i++, entry++) {
      page[32 + (entry >> 2)] &= ~(1 << ((entry & 3) * 2));
    }
  }
  function item(ns, type, span, chunk, key, setValue) {
    const bytes = new Uint8Array(32).fill(0xff);
    bytes.set([ns, type, span, chunk]);
    bytes.fill(0, 8, 24);
    bytes.set(utf8.encode(key), 8);
    const entryView = new DataView(bytes.buffer);
    setValue(entryView, bytes);
    entryView.setUint32(4, nvsCrc(bytes.subarray(0, 4), bytes.subarray(8)), true);
    record(bytes);
  }
  item(0, 0x01, 1, 0xff, 'sugarat_wifi', (_view, bytes) => { bytes[24] = 1; });
  const blobEntries = Math.ceil(value.length / 32);
  item(1, 0x42, 1 + blobEntries, 0, 'station', (view) => {
    view.setUint16(24, value.length, true);
    view.setUint32(28, nvsCrc(value), true);
  });
  record(value, blobEntries);
  item(1, 0x48, 1, 0xff, 'station', (view, bytes) => {
    view.setUint32(24, value.length, true);
    bytes[28] = 1;
    bytes[29] = 0;
  });
  return page.buffer;
}
