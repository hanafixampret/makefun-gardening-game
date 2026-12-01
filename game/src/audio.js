// audio.js — efek suara Kebun Ceria, disintesis langsung dengan WebAudio.
// Tanpa file suara: setiap bunyi adalah osilator pendek dengan amplopnya sendiri.

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  tone(freq, dur, type, vol, when = 0) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  plant() {
    this.tone(320, 0.12, 'triangle', 0.18);
    this.tone(210, 0.14, 'triangle', 0.14, 0.06);
  }

  water() {
    this.tone(880, 0.1, 'sine', 0.1);
    this.tone(660, 0.12, 'sine', 0.1, 0.07);
    this.tone(520, 0.16, 'sine', 0.09, 0.14);
  }

  harvest() {
    this.tone(523, 0.1, 'triangle', 0.16);
    this.tone(659, 0.1, 'triangle', 0.16, 0.07);
    this.tone(784, 0.18, 'triangle', 0.18, 0.14);
  }

  coin() {
    this.tone(988, 0.09, 'square', 0.07);
    this.tone(1319, 0.16, 'square', 0.07, 0.07);
  }

  error() {
    this.tone(160, 0.18, 'sawtooth', 0.08);
  }

  pest() {
    this.tone(220, 0.08, 'square', 0.06);
    this.tone(185, 0.12, 'square', 0.06, 0.08);
  }

  newDay() {
    this.tone(392, 0.12, 'triangle', 0.14);
    this.tone(523, 0.12, 'triangle', 0.14, 0.1);
    this.tone(659, 0.2, 'triangle', 0.14, 0.2);
  }

  win() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.16, i * 0.13));
  }

  click() {
    this.tone(700, 0.05, 'sine', 0.08);
  }

  rain() {
    this.tone(1200, 0.12, 'sine', 0.05);
    this.tone(900, 0.14, 'sine', 0.05, 0.1);
  }

  lose() {
    [392, 330, 262].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.13, i * 0.16));
  }
}
