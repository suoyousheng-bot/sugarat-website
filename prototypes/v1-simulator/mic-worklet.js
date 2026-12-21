// Convert the browser's device rate to 16 kHz mono by averaging each output sample.
class SugaratMic extends AudioWorkletProcessor {
  constructor() {
    super();
    this.phase = 0;
    this.sum = 0;
    this.size = 0;
    this.packet = new DataView(new ArrayBuffer(640));
    this.peak = 0;
  }

  process(inputs) {
    for (const sample of inputs[0]?.[0] ?? []) {
      let weight = 16000;
      while (weight > 0) {
        const take = Math.min(weight, sampleRate - this.phase);
        this.phase += take;
        this.sum += sample * take;
        weight -= take;
        if (this.phase < sampleRate) continue;
        const v = Math.max(-1, Math.min(1, this.sum / sampleRate));
        this.packet.setInt16(this.size, Math.round(v * (v < 0 ? 32768 : 32767)), true);
        this.peak = Math.max(this.peak, Math.abs(v));
        this.phase = this.sum = 0;
        this.size += 2;
        if (this.size === this.packet.byteLength) {
          const data = this.packet.buffer;
          this.port.postMessage({ data, peak: this.peak }, [data]);
          this.packet = new DataView(new ArrayBuffer(640));
          this.size = this.peak = 0;
        }
      }
    }
    return true;
  }
}

registerProcessor('sugarat-mic', SugaratMic);
