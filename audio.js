// 音效管理 - 使用 Web Audio API 合成
class AudioManager {
  constructor() {
    this.ctx = null;
    this.enabled = CONFIG.SOUND_ENABLED;
    this.musicEnabled = CONFIG.MUSIC_ENABLED;
    this.musicOsc = null;
    this.musicGain = null;
    this.init();
  }

  init() {
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      this.enabled = false;
      this.musicEnabled = false;
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _playTone(freq, duration, type = 'square', volume = 0.1) {
    if (!this.enabled || !this.ctx) return;
    this.resume();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  _playNoise(duration, volume = 0.08) {
    if (!this.enabled || !this.ctx) return;
    this.resume();
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 800;
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start();
  }

  shoot() { this._playTone(800, 0.05, 'square', 0.03); }
  enemyShoot() { this._playTone(300, 0.08, 'sawtooth', 0.04); }
  explosion() { this._playNoise(0.15, 0.08); }
  bossExplosion() { this._playNoise(0.5, 0.15); this._playTone(60, 0.4, 'sawtooth', 0.1); }
  powerUp() { this._playTone(880, 0.1, 'sine', 0.06); setTimeout(() => this._playTone(1320, 0.1, 'sine', 0.06), 80); }
  weaponUp() {
    this._playTone(440, 0.08, 'sine', 0.06);
    setTimeout(() => this._playTone(660, 0.08, 'sine', 0.06), 80);
    setTimeout(() => this._playTone(880, 0.08, 'sine', 0.06), 160);
  }
  bomb() { this._playNoise(0.3, 0.15); this._playTone(80, 0.3, 'sawtooth', 0.12); }
  hurt() { this._playTone(200, 0.1, 'sawtooth', 0.08); setTimeout(() => this._playTone(150, 0.1, 'sawtooth', 0.08), 100); }
  bossWarning() { this._playTone(100, 0.3, 'sawtooth', 0.08); setTimeout(() => this._playTone(120, 0.3, 'sawtooth', 0.08), 300); }
  gameOver() { this._playTone(300, 0.2, 'sawtooth', 0.08); setTimeout(() => this._playTone(200, 0.3, 'sawtooth', 0.08), 200); }

  startMusic() {
    if (!this.musicEnabled || !this.ctx || this.musicOsc) return;
    this.resume();
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.03;
    this.musicGain.connect(this.ctx.destination);
    this._playMusicLoop();
  }

  _playMusicLoop() {
    if (!this.musicEnabled) return;
    const notes = [130.81, 164.81, 196.00, 220.00, 261.63, 220.00, 196.00, 164.81];
    let i = 0;
    const play = () => {
      if (!this.musicEnabled || !this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = notes[i % notes.length];
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.02, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
      osc.connect(g);
      g.connect(this.musicGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.25);
      i++;
      this.musicTimer = setTimeout(play, 250);
    };
    play();
  }

  stopMusic() {
    this.musicEnabled = false;
    if (this.musicTimer) clearTimeout(this.musicTimer);
    this.musicOsc = null;
  }

  setBossMusic() {
    // Boss 战时音乐更紧张，用更低的音符
    this.musicEnabled = true;
  }
}

const audio = new AudioManager();