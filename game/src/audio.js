export class SoundKitchen {
  constructor() {
    this.context = null;
    this.muted = false;
    this.lastCorn = 0;
  }

  unlock() {
    try {
      if (!this.context) this.context = new (window.AudioContext || window.webkitAudioContext)();
      if (this.context.state === 'suspended') this.context.resume();
    } catch { this.context = null; }
  }

  toggle() {
    this.muted = !this.muted;
    if (this.muted && this.context) this.context.suspend();
    if (!this.muted) this.unlock();
    return this.muted;
  }

  tone(start, end, duration, delay = 0, shape = 'sine', volume = 0.07) {
    if (!this.context || this.muted) return;
    const now = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = shape;
    oscillator.frequency.setValueAtTime(start, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, end), now + duration);
    envelope.gain.setValueAtTime(0.001, now);
    envelope.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(envelope);
    envelope.connect(this.context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.03);
  }

  noise(duration, frequency, volume = 0.07) {
    if (!this.context || this.muted) return;
    const length = Math.floor(this.context.sampleRate * duration);
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) data[index] = Math.random() * 2 - 1;
    const source = this.context.createBufferSource();
    const filter = this.context.createBiquadFilter();
    const envelope = this.context.createGain();
    source.buffer = buffer;
    filter.type = 'lowpass';
    filter.frequency.value = frequency;
    envelope.gain.setValueAtTime(volume, this.context.currentTime);
    envelope.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + duration);
    source.connect(filter); filter.connect(envelope); envelope.connect(this.context.destination);
    source.start();
  }

  play(event) {
    if (!this.context || this.muted) return;
    if (event === 'start') {
      for (let index = 0; index < 5; index += 1) this.tone(230 + index % 2 * 90, 130, 0.11, index * 0.085, 'triangle', 0.12);
    } else if (event === 'flap') { this.noise(0.12, 1100, 0.13); this.tone(340, 540, 0.1, 0, 'triangle'); }
    else if (event === 'land' || event === 'hit') { this.tone(100, 35, 0.15, 0, 'sine', 0.14); this.noise(0.09, 480); }
    else if (event === 'whoosh') this.noise(0.3, 3400, 0.055);
    else if (event === 'corn') {
      if (this.context.currentTime - this.lastCorn > 0.045) { this.tone(920, 1250, 0.09, 0, 'sine', 0.06); this.lastCorn = this.context.currentTime; }
    } else if (event === 'shout') { this.tone(180, 290, 0.16, 0, 'sawtooth', 0.035); this.tone(280, 110, 0.22, 0.15, 'triangle', 0.08); }
    else if (event === 'caught') { for (let index = 0; index < 4; index += 1) this.tone(240 - index * 36, 180 - index * 38, 0.32, index * 0.26, 'sawtooth', 0.04); }
    else if (event === 'escaped') { [523, 659, 784, 1046, 784, 1046].forEach((note, index) => this.tone(note, note, 0.23, index * 0.14, 'triangle', 0.1)); }
    else if (['feather', 'pie', 'stage'].includes(event)) { [523, 659, 784].forEach((note, index) => this.tone(note, note, 0.18, index * 0.1, 'triangle', 0.08)); }
    else if (event === 'hide') this.tone(460, 120, 0.3, 0, 'sine', 0.08);
  }
}
