// BloxVerse Procedural WebAudio Synthesizer (Zero external files needed!)
(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    tone(freq, endFreq, duration, type = 'sine', vol = 0.18, delay = 0) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const t0 = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
      }
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    }

    noise(duration = 0.2, vol = 0.22) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const sampleRate = this.ctx.sampleRate;
      const len = Math.floor(sampleRate * duration);
      const buf = this.ctx.createBuffer(1, len, sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 950;
      const gain = this.ctx.createGain();
      gain.gain.value = vol;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
    }

    click() {
      this.tone(680, 420, 0.055, 'triangle', 0.1);
    }

    jump() {
      this.tone(240, 560, 0.16, 'sine', 0.16);
    }

    spring() {
      this.tone(220, 880, 0.28, 'triangle', 0.22);
      this.tone(440, 1180, 0.22, 'sine', 0.14, 0.06);
    }

    coin() {
      this.tone(988, 988, 0.08, 'square', 0.1);
      this.tone(1318, 1318, 0.22, 'square', 0.1, 0.075);
    }

    buy() {
      this.tone(523, 659, 0.09, 'triangle', 0.16);
      this.tone(659, 1046, 0.18, 'triangle', 0.18, 0.09);
    }

    checkpoint() {
      this.tone(523, 523, 0.1, 'triangle', 0.16, 0);
      this.tone(659, 659, 0.1, 'triangle', 0.16, 0.09);
      this.tone(784, 1046, 0.25, 'triangle', 0.18, 0.18);
    }

    oof() {
      // Classic low chunky Roblox-inspired "Oof!" synth
      this.tone(310, 135, 0.24, 'sawtooth', 0.22);
      this.tone(215, 95, 0.26, 'triangle', 0.22, 0.02);
    }

    swordSwing() {
      this.tone(520, 160, 0.11, 'sine', 0.14);
    }

    swordHit() {
      this.noise(0.11, 0.24);
      this.tone(190, 80, 0.12, 'square', 0.16);
    }

    explosion() {
      this.noise(0.45, 0.36);
      this.tone(120, 32, 0.42, 'sawtooth', 0.26);
    }

    victory() {
      const notes = [523, 659, 784, 1046, 784, 1046];
      notes.forEach((n, idx) => {
        this.tone(n, n, 0.15, 'triangle', 0.17, idx * 0.11);
      });
    }
  }

  window.SFX = new SoundEngine();
})();
