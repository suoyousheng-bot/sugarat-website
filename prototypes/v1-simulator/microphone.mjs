import { say } from './language.mjs';

export class FirmwareMicrophone {
  constructor(button, meter, status, push) {
    this.button = button;
    this.meter = meter;
    this.status = status;
    this.push = push;
    this.generation = 0;
    button.addEventListener('click', () => {
      if (this.context) this.stop();
      else void this.start();
    });
  }

  setAvailable(running) {
    if (!running) this.stop();
    this.button.disabled = !running;
  }

  async start() {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext || !navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) {
      say(this.status, '此浏览器无法访问麦克风');
      return;
    }

    const generation = ++this.generation;
    try {
      const context = new AudioContext();
      this.context = context;
      say(this.button, '关闭麦克风');
      say(this.status, '等待麦克风授权');
      const resumed = context.resume().then(() => true, () => false);
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      if (generation !== this.generation) {
        for (const track of stream.getTracks()) track.stop();
        return;
      }
      this.stream = stream;
      if (!await resumed) throw new Error('Audio context could not start');
      await context.audioWorklet.addModule('./mic-worklet.js?v=1');
      if (generation !== this.generation) return;
      const source = context.createMediaStreamSource(stream);
      const node = new AudioWorkletNode(context, 'sugarat-mic', {
        channelCount: 1, channelCountMode: 'explicit',
      });
      this.source = source;
      this.node = node;
      node.port.onmessage = ({ data: { data, peak } }) => {
        if (generation !== this.generation) return;
        this.meter.value = Math.max(Math.sqrt(peak), this.meter.value * 0.85);
        this.push(data);
      };
      node.addEventListener('processorerror', () => {
        if (generation === this.generation) this.stop('麦克风采样失败');
      });
      for (const track of stream.getAudioTracks()) {
        track.addEventListener('ended', () => {
          if (generation === this.generation) this.stop('麦克风已断开');
        }, { once: true });
      }
      // The processor emits no audio to the browser speaker.
      source.connect(node);
      node.connect(context.destination);
      this.button.setAttribute('aria-pressed', 'true');
      say(this.status, '麦克风 · 16 kHz 单声道');
    } catch (error) {
      if (generation !== this.generation) return;
      this.stop(error.name === 'NotAllowedError' ? '麦克风权限未授权' :
        error.name === 'NotFoundError' ? '未找到麦克风' : '无法启动麦克风');
    }
  }

  stop(message = '') {
    this.generation++;
    this.node?.port.close();
    this.node?.disconnect();
    this.source?.disconnect();
    for (const track of this.stream?.getTracks() ?? []) track.stop();
    if (this.context) void this.context.close().catch(() => {});
    this.context = this.stream = this.node = this.source = undefined;
    say(this.button, '开启麦克风');
    this.button.setAttribute('aria-pressed', 'false');
    say(this.status, message);
    this.meter.value = 0;
    this.push();
  }
}
