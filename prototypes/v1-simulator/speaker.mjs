import { say } from './language.mjs';

// esp32sim audio messages carry a little-endian sample rate and signed mono PCM.
export class FirmwareSpeaker {
  constructor(button, meter) {
    this.button = button;
    this.meter = meter;
    this.sources = new Set();
    this.lead = 0.08;
    this.nextStart = 0;
    this.enabled = false;
    button.addEventListener('click', () => void this.toggle());
  }

  async toggle() {
    if (this.enabled) {
      this.enabled = false;
      this.reset();
      this.updateButton();
      return;
    }
    this.button.disabled = true;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) throw new Error('Web Audio unavailable');
      if (!this.context) {
        this.context = new AudioContext();
        this.context.addEventListener('statechange', () => {
          if (this.context.state !== 'running') this.reset();
          this.updateButton();
        });
      }
      await this.context.resume();
      this.enabled = this.context.state === 'running';
    } catch {
      this.enabled = false;
    } finally {
      this.button.disabled = false;
      this.updateButton();
    }
  }

  updateButton() {
    const audible = this.enabled && this.context?.state === 'running';
    if (!audible) this.enabled = false;
    this.button.setAttribute('aria-pressed', String(audible));
    say(this.button, audible ? '静音' : '开启声音');
  }

  reset() {
    for (const source of this.sources) source.stop();
    this.sources.clear();
    this.meter.value = 0;
    this.nextStart = 0;
    this.lead = 0.08;
  }

  play(packet) {
    if (!this.enabled || this.context.state !== 'running' || packet.byteLength < 7 ||
        (packet.byteLength - 5) % 2 !== 0) return;
    const view = new DataView(packet);
    const rate = view.getUint32(1, true);
    const samples = (packet.byteLength - 5) / 2;
    if (rate < 8000 || rate > 96000 || samples > rate / 2) return;

    const now = this.context.currentTime;
    // Drop buffers arriving faster than playback can drain. A suspended or restarted
    // firmware should not leave the previous run's sounds queued in the browser.
    if (this.nextStart > now + 0.32) return;
    if (this.nextStart < now + 0.01) {
      if (this.nextStart) this.lead = Math.min(this.lead + 0.02, 0.20);
      this.nextStart = now + this.lead;
    }

    const buffer = this.context.createBuffer(1, samples, rate);
    const output = buffer.getChannelData(0);
    let peak = 0;
    for (let i = 0; i < samples; i++) {
      const value = view.getInt16(5 + i * 2, true) / 32768;
      output[i] = value;
      peak = Math.max(peak, Math.abs(value));
    }
    this.meter.value = Math.max(Math.sqrt(peak), this.meter.value * 0.86);

    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.connect(this.context.destination);
    source.addEventListener('ended', () => {
      source.disconnect();
      this.sources.delete(source);
      if (!this.sources.size) this.meter.value = 0;
    }, { once: true });
    this.sources.add(source);
    source.start(this.nextStart);
    this.nextStart += buffer.duration;
  }
}
