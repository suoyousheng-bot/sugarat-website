// Adapted from ThinkReady community-platform.ts (MIT); see docs/web-community.md.
import { Buffer } from "buffer";
import { md5 } from "@noble/hashes/legacy.js";
const createHash = () => ({ update: (value) => ({ digest: () => Buffer.from(md5(value)) }) });
import { crc32, applicationIdentity } from "./firmware-validation.js";
function readFlashTable(bytes) {
  if (bytes.length !== 4096) throw new Error("Invalid table size");
  const rows = [];
  let end = 0;
  while (end < 3072 && bytes.readUInt16LE(end) === 20650) {
    rows.push({
      type: bytes.readUInt8(end + 2),
      subtype: bytes.readUInt8(end + 3),
      offset: bytes.readUInt32LE(end + 4),
      size: bytes.readUInt32LE(end + 8),
      flags: bytes.readUInt32LE(end + 28),
      label: bytes.subarray(end + 12, end + 28).toString().replace(/\0.*$/su, "")
    });
    end += 32;
  }
  if (!end || end >= 3072 || bytes.readUInt16LE(end) !== 60395 || !createHash("md5").update(bytes.subarray(0, end)).digest().equals(bytes.subarray(end + 16, end + 32))) throw new Error("Invalid partition MD5");
  const used = rows.filter((row) => row.size).sort((a, b) => a.offset - b.offset);
  let previousEnd = 36864;
  for (const row of used) {
    if (row.offset < previousEnd || row.offset + row.size > 33554432 || row.offset % 4096 || row.size % 4096)
      throw new Error("Invalid partition range");
    previousEnd = row.offset + row.size;
  }
  return { bytes: Buffer.from(bytes), rows };
}
function encode(rows) {
  const bytes = Buffer.alloc(4096, 255);
  rows.forEach((row, index) => {
    const at2 = index * 32;
    bytes.writeUInt16LE(20650, at2);
    bytes[at2 + 2] = row.type;
    bytes[at2 + 3] = row.subtype;
    bytes.writeUInt32LE(row.offset, at2 + 4);
    bytes.writeUInt32LE(row.size, at2 + 8);
    bytes.fill(0, at2 + 12, at2 + 32);
    bytes.write(row.label, at2 + 12, 16, "ascii");
    bytes.writeUInt32LE(row.flags, at2 + 28);
  });
  const at = rows.length * 32;
  bytes.writeUInt16LE(60395, at);
  createHash("md5").update(bytes.subarray(0, at)).digest().copy(bytes, at + 16);
  return readFlashTable(bytes);
}
function initialFlashTable(multi) {
  const data = (label, subtype, offset, size) => ({ label, type: 1, subtype, offset, size, flags: 0 });
  const factory = {
    label: multi ? "factory" : "launcher",
    type: 0,
    subtype: 0,
    offset: 65536,
    size: multi ? 3145728 : 16646144,
    flags: 0
  };
  return encode(multi ? [
    data("nvs", 2, 36864, 20480),
    data("otadata", 0, 57344, 8192),
    factory,
    ...Array.from({ length: 16 }, (_, i) => ({ label: `ota_${i}`, type: 0, subtype: 16 + i, offset: 13697024, size: 0, flags: 0 })),
    data("nvs_keys", 4, 13697024, 4096),
    data("phy_init", 1, 13701120, 4096),
    data("app_nvs", 2, 13705216, 65536),
    data("agent_nvs", 2, 13770752, 65536),
    data("font_cjk", 153, 13836288, 2293760),
    data("pt_guard", 6, 16130048, 16384),
    data("appdata", 129, 16777216, 16777216)
  ] : [
    data("nvs", 2, 36864, 24576),
    data("phy_init", 1, 61440, 4096),
    factory,
    data("pt_bak", 6, 16711680, 4096),
    data("otadata", 0, 16715776, 8192),
    data("appdata", 129, 16777216, 16777216)
  ]);
}
function isLauncherTable(table) {
  const expected = initialFlashTable(true).rows;
  return table.rows.length === expected.length && expected.every((want) => {
    const got = table.rows.find((row) => row.type === want.type && row.subtype === want.subtype && (want.type === 0 && want.subtype === 0 || row.label === want.label));
    if (!got || got.flags !== 0) return false;
    if (want.type === 0 && want.subtype >= 16 && want.subtype < 32)
      return got.size === 0 ? got.offset === 13697024 : got.offset >= 3211264 && got.offset + got.size <= 13697024 && got.offset % 65536 === 0 && got.size % 65536 === 0;
    return got.offset === want.offset && got.size === want.size;
  });
}
const launcherProbe = { offset: 32768, bytes: 33280, flashBytes: 33554432 };
function readLauncherLayout(probe) {
  if (probe.length !== launcherProbe.bytes) throw new Error("Invalid launcher probe size");
  let table;
  try {
    table = readFlashTable(probe.subarray(0, 4096));
  } catch (_unreadableTable) {
    table = null;
  }
  let factoryProject;
  const factory = probe.subarray(65536 - launcherProbe.offset);
  try {
    factoryProject = applicationIdentity(factory).project;
  } catch (_unreadableFactory) {
    factoryProject = null;
  }
  const launcherTable = table !== null && isLauncherTable(table) ? table : null;
  return {
    launcher: launcherTable !== null || factoryProject === "SDGOODS_LAUNCHER",
    factoryProject,
    installedApplications: launcherTable?.rows.filter((row) => row.type === 0 && row.subtype >= 16 && row.subtype < 32 && row.size > 0).length ?? 0
  };
}
function allocateLauncherSlot(table, imageBytes) {
  if (!isLauncherTable(table)) throw new Error("Unsupported launcher table");
  const slots = table.rows.filter((row) => row.type === 0 && row.subtype >= 16 && row.subtype < 32);
  const empty = slots.find((row) => row.size === 0);
  const size = Math.ceil((imageBytes + 57344) / 65536) * 65536;
  const used = slots.filter((row) => row.size).sort((a, b) => a.offset - b.offset);
  let offset = 3211264;
  for (const row of used) {
    if (row.offset - offset >= size) break;
    offset = row.offset + row.size;
  }
  if (!empty || offset + size > 13697024) throw new Error("No launcher space");
  const rows = table.rows.map((row) => row === empty ? { ...row, offset, size } : row);
  return {
    table: encode(rows),
    slot: empty.subtype - 16,
    offset,
    size,
    freeBytes: 10485760 - used.reduce((sum, row) => sum + row.size, 0)
  };
}
function journalGeneration(bytes) {
  if (bytes.length !== 8192 || bytes.subarray(0, 8).toString() !== "ALPTJ001" || bytes.readUInt32LE(12) !== 4096 || crc32(bytes.subarray(32, 4128)) !== bytes.readUInt32LE(16) || crc32(bytes.subarray(0, 20)) !== bytes.readUInt32LE(20)) return null;
  return bytes.readUInt32LE(8);
}
function buildJournal(table, generation, previous) {
  if (generation >= 4294967295) throw new Error("Journal generation exhausted");
  const bytes = Buffer.alloc(8192, 255);
  bytes.write("ALPTJ001");
  bytes.writeUInt32LE(generation, 8);
  bytes.writeUInt32LE(4096, 12);
  bytes.writeUInt32LE(crc32(table.bytes), 16);
  bytes.writeUInt32LE(crc32(bytes.subarray(0, 20)), 20);
  if (previous) previous.copy(bytes, 24, 24, 32);
  table.bytes.copy(bytes, 32);
  return bytes;
}
function releaseLauncherSlots(table, slots) {
  return encode(table.rows.map((row) => row.type === 0 && slots.includes(row.subtype - 16) ? { ...row, offset: 13697024, size: 0 } : row));
}
export {
  allocateLauncherSlot,
  buildJournal,
  initialFlashTable,
  isLauncherTable,
  journalGeneration,
  launcherProbe,
  readFlashTable,
  readLauncherLayout,
  releaseLauncherSlots
};
