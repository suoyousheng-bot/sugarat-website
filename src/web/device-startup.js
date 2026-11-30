// esptool-js 0.7.1 HardReset only releases RTS. Emit the full pulse used by
// Espressif's Python HardReset, with GPIO0 released before exiting download mode.
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
export async function resetToApplication(transport, delay = wait) {
  await transport.setDTR(false);
  try {
    await transport.setRTS(true);
    await delay(200);
  } finally {
    await transport.setRTS(false);
    await transport.setDTR(false);
  }
  await delay(200);
}
export function startupEvidence(text, identity) {
  const clean = text.replace(/\x1b\[[0-9;]*m/g, '');
  const fatal = clean.match(/[^\r\n]*(?:Guru Meditation|panic'ed|abort\(\) was called|invalid header|No bootable app partitions|Failed to load app)[^\r\n]*/i);
  if (fatal) return { started: false, failed: true, message: fatal[0].slice(0, 240) };
  const projects = [...clean.matchAll(/Project name:\s*([\w.-]+)/g)], versions = [...clean.matchAll(/App version:\s*([^\s]+)/g)];
  const project = projects.at(-1)?.[1], version = versions.at(-1)?.[1];
  return { started: project === identity.project && version === identity.version && /main_task: Calling app_main\(\)/.test(clean), failed: false, project, version };
}
export function redactStartupLine(line) {
  if (/ssid|password|token|secret|credential|authorization/i.test(line)) return '[sensitive startup line redacted]';
  return line.replace(/https?:\/\/\S+/g, '[URL redacted]');
}
export async function restartAndObserve({ transport, identity, log = () => {}, timeoutMs = 10000, reset = resetToApplication, delay = wait }) {
  // ESPLoader already owns the serial stream via Transport.readLoop. Consume its
  // public raw buffer instead of acquiring a competing Web Serial reader.
  const canRead = typeof transport.peek === 'function' && typeof transport.flushInput === 'function';
  if (canRead) transport.flushInput();
  await reset(transport);
  if (!canRead) return { resetSent: true, started: false, failed: false, message: 'The restart pulse was sent, but the startup log could not be read. Power-cycle the badge if its screen stays black.' };
  const deadline = Date.now() + timeoutMs, decoder = new TextDecoder();
  let text = '', pending = '';
  while (Date.now() < deadline) {
    const bytes = transport.peek();
    transport.flushInput();
    if (bytes.length) {
      const chunk = decoder.decode(bytes, { stream: true });
      text = (text + chunk).slice(-24000); pending += chunk;
      const lines = pending.split(/\r?\n/); pending = lines.pop();
      for (const line of lines) log(redactStartupLine(line) + '\n');
      const result = startupEvidence(text, identity);
      if (result.started || result.failed) return { ...result, resetSent: true };
    }
    await delay(Math.min(50, Math.max(1, deadline - Date.now())));
  }
  return { resetSent: true, started: false, failed: false, message: 'Startup was not observed. Disconnect and power-cycle the badge, then check its screen.' };
}
// esptool-js handshake failures that a manual BOOT restart usually resolves.
// Port access errors (busy, permission) are deliberately excluded.
export function needsDownloadMode(message = '') {
  return /Failed to connect with the device|Wrong boot mode detected|serial TX path seems to be down/i.test(message);
}
