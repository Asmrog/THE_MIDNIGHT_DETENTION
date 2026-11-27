/**
 * THE MIDNIGHT DETENTION - 3D First-Person Survival Horror Engine
 * Built with Three.js (WebGL), Procedural 3D Textures & Audio,
 * Dynamic SpotLight Flashlight with Shadows & Proximity Color Shifts,
 * 3D Specter Entity AI (Debug Exploration Mode Toggleable),
 * 3D Dacia Duster 2019 Getaway Vehicle & Cinematic Dawn Ending,
 * Secret Easter Egg Desk ("ابراهيم أنور"), Glassmorphism Settings & Credits Modal.
 * 
 * Lead Developer: ابراهيم أنور (Ibrahim Anouer) - 2026
 * 
 * FEATURES:
 * - Advanced Heartbeat System (4 danger levels: Safe → Alert → Danger → Critical)
 * - Full Mobile Support (D-Pad, Touch Look, Action Buttons with zero-delay)
 * - Multi-layout Keyboard (WASD, ZQSD, Arrows, Arabic)
 */

'use strict';

/* ==========================================================================
   1. PROCEDURAL WEB AUDIO ENGINE (Zero External Dependencies)
   ========================================================================== */
class HorrorAudioEngine {
  constructor() {
    this.ctx = null;
    this.initialized = false;
    this.masterGain = null;
    this.ambientGain = null;
    this.ambientOsc1 = null;
    this.ambientOsc2 = null;
    this.heartbeatBpm = 68;
    this.whisperGain = null;
    this.whisperNode = null;
    this.isMuted = false;
    this.volume = 0.85;
  }

  init() {
    if (this.initialized) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.startAmbientDrone();
      this.startWhisperLayer();

      this.initialized = true;
    } catch (e) {
      console.warn('AudioContext failed to initialize:', e);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(muted) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  startAmbientDrone() {
    if (!this.ctx) return;
    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.setValueAtTime(0.18, this.ctx.currentTime);
    this.ambientGain.connect(this.masterGain);

    this.ambientOsc1 = this.ctx.createOscillator();
    this.ambientOsc1.type = 'sawtooth';
    this.ambientOsc1.frequency.setValueAtTime(55, this.ctx.currentTime);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(140, this.ctx.currentTime);
    filter.Q.setValueAtTime(4, this.ctx.currentTime);

    this.ambientOsc2 = this.ctx.createOscillator();
    this.ambientOsc2.type = 'sine';
    this.ambientOsc2.frequency.setValueAtTime(56.2, this.ctx.currentTime);

    this.ambientOsc1.connect(filter);
    this.ambientOsc2.connect(filter);
    filter.connect(this.ambientGain);

    this.ambientOsc1.start();
    this.ambientOsc2.start();
  }

  startWhisperLayer() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(450, this.ctx.currentTime);
    bandpass.Q.setValueAtTime(6.0, this.ctx.currentTime);

    this.whisperGain = this.ctx.createGain();
    this.whisperGain.gain.setValueAtTime(0.015, this.ctx.currentTime);

    whiteNoise.connect(bandpass);
    bandpass.connect(this.whisperGain);
    this.whisperGain.connect(this.masterGain);

    whiteNoise.start();
  }

  updateMonsterProximity(intensity) {
    if (!this.ctx || !this.initialized) return;
    const t = this.ctx.currentTime;
    if (this.whisperGain) {
      const targetGain = 0.015 + intensity * 0.16;
      this.whisperGain.gain.setTargetAtTime(targetGain, t, 0.1);
    }
    this.heartbeatBpm = Math.round(68 + intensity * 105);
  }

  playHeartbeat(volumeMultiplier = 1.0) {
    if (!this.ctx || !this.initialized || this.isMuted) return;
    const t = this.ctx.currentTime;
    const vol = Math.min(1.0, 0.7 * volumeMultiplier);

    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(80, t);
    osc1.frequency.exponentialRampToValueAtTime(32, t + 0.12);

    gain1.gain.setValueAtTime(vol, t);
    gain1.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

    osc1.connect(gain1);
    gain1.connect(this.masterGain);
    osc1.start(t);
    osc1.stop(t + 0.16);

    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(70, t + 0.14);
    osc2.frequency.exponentialRampToValueAtTime(28, t + 0.28);

    gain2.gain.setValueAtTime(0, t);
    gain2.gain.setValueAtTime(vol * 0.8, t + 0.14);
    gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.32);

    osc2.connect(gain2);
    gain2.connect(this.masterGain);
    osc2.start(t + 0.14);
    osc2.stop(t + 0.33);
  }

  playFootstep() {
    if (!this.ctx || !this.initialized || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(85 + Math.random() * 25, t);
    osc.frequency.exponentialRampToValueAtTime(25, t + 0.08);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, t);

    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(t);
    osc.stop(t + 0.1);
  }

  playFlashlightToggle() {
    if (!this.ctx || !this.initialized || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1400, t);
    osc.frequency.exponentialRampToValueAtTime(300, t + 0.04);

    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.05);
  }

  playKeyPickup() {
    if (!this.ctx || !this.initialized || this.isMuted) return;
    const t = this.ctx.currentTime;
    [880, 1174.66, 1760, 2349.32].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + idx * 0.04);

      gain.gain.setValueAtTime(0, t);
      gain.gain.setValueAtTime(0.25 - idx * 0.04, t + idx * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.04 + 1.2);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t + idx * 0.04);
      osc.stop(t + idx * 0.04 + 1.3);
    });
  }

  playDoorRattle() {
    if (!this.ctx || !this.initialized || this.isMuted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(70, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.25);

    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  playDoorUnlockAndEscape() {
    if (!this.ctx || !this.initialized || this.isMuted) return;
    const t = this.ctx.currentTime;

    const oscBolt = this.ctx.createOscillator();
    const gainBolt = this.ctx.createGain();
    oscBolt.type = 'sawtooth';
    oscBolt.frequency.setValueAtTime(160, t);
    oscBolt.frequency.exponentialRampToValueAtTime(80, t + 0.4);
    gainBolt.gain.setValueAtTime(0.5, t);
    gainBolt.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    oscBolt.connect(gainBolt);
    gainBolt.connect(this.masterGain);
    oscBolt.start(t);
    oscBolt.stop(t + 0.46);

    [261.63, 329.63, 392.00, 523.25].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + 0.3);

      gain.gain.setValueAtTime(0.001, t + 0.3);
      gain.gain.linearRampToValueAtTime(0.2, t + 1.5);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 4.5);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t + 0.3);
      osc.stop(t + 4.6);
    });
  }

  playCarEngineStart() {
    if (!this.ctx || !this.initialized || this.isMuted) return;
    const t = this.ctx.currentTime;

    for (let i = 0; i < 3; i++) {
      const crankOsc = this.ctx.createOscillator();
      const crankGain = this.ctx.createGain();
      crankOsc.type = 'sawtooth';
      crankOsc.frequency.setValueAtTime(50, t + i * 0.15);
      crankOsc.frequency.exponentialRampToValueAtTime(95, t + i * 0.15 + 0.11);

      crankGain.gain.setValueAtTime(0.35, t + i * 0.15);
      crankGain.gain.exponentialRampToValueAtTime(0.01, t + i * 0.15 + 0.13);

      crankOsc.connect(crankGain);
      crankGain.connect(this.masterGain);
      crankOsc.start(t + i * 0.15);
      crankOsc.stop(t + i * 0.15 + 0.14);
    }

    const engOsc = this.ctx.createOscillator();
    const engGain = this.ctx.createGain();
    const engFilter = this.ctx.createBiquadFilter();

    engOsc.type = 'sawtooth';
    engOsc.frequency.setValueAtTime(80, t + 0.55);
    engOsc.frequency.linearRampToValueAtTime(170, t + 0.85);
    engOsc.frequency.linearRampToValueAtTime(70, t + 1.8);

    engFilter.type = 'lowpass';
    engFilter.frequency.setValueAtTime(260, t + 0.55);

    engGain.gain.setValueAtTime(0.01, t + 0.55);
    engGain.gain.linearRampToValueAtTime(0.5, t + 0.85);
    engGain.gain.exponentialRampToValueAtTime(0.15, t + 3.8);

    engOsc.connect(engFilter);
    engFilter.connect(engGain);
    engGain.connect(this.masterGain);

    engOsc.start(t + 0.55);
    engOsc.stop(t + 4.0);
  }

  playJumpscare() {
    if (!this.ctx || !this.initialized || this.isMuted) return;
    const t = this.ctx.currentTime;

    [180, 245, 370, 780, 1140, 1920].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.linearRampToValueAtTime(freq * 0.4, t + 0.6);

      gain.gain.setValueAtTime(0.4, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.75);
    });

    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(110, t);
    subOsc.frequency.exponentialRampToValueAtTime(25, t + 0.8);
    subGain.gain.setValueAtTime(0.9, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.9);

    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(t);
    subOsc.stop(t + 0.95);
  }
}

/* ==========================================================================
   1.5 HEARTBEAT SYSTEM - ADVANCED PROXIMITY DETECTION
   ========================================================================== */
class HeartbeatSystem {
  constructor() {
    this.bpm = 68;
    this.baseBpm = 68;
    this.maxBpm = 185;
    this.dangerLevel = 0; // 0=safe, 1=alert, 2=danger, 3=critical
    this.lastBeatTime = 0;
    this.beatInterval = 0;
    this.beatStrength = 1.0;
    this.recoveryRate = 0.95;
    this.attackRate = 1.8;
    this.proximity = 0;
    this.isChasing = false;
  }

  update(proximityRatio, chasing) {
    this.proximity = proximityRatio;
    this.isChasing = chasing;
    
    let targetBpm = this.baseBpm;
    
    if (proximityRatio > 0) {
      const factor = Math.pow(proximityRatio, 1.8);
      targetBpm = this.baseBpm + (this.maxBpm - this.baseBpm) * Math.min(factor, 1);
      
      if (chasing) {
        targetBpm *= 1.2;
        targetBpm = Math.min(targetBpm, this.maxBpm);
      }
    }

    const rate = chasing ? this.attackRate : this.recoveryRate;
    this.bpm += (targetBpm - this.bpm) * rate * 0.04;
    this.bpm = Math.max(this.baseBpm, Math.min(this.maxBpm, this.bpm));

    const normalizedBpm = (this.bpm - this.baseBpm) / (this.maxBpm - this.baseBpm);
    if (normalizedBpm < 0.25) this.dangerLevel = 0;
    else if (normalizedBpm < 0.50) this.dangerLevel = 1;
    else if (normalizedBpm < 0.75) this.dangerLevel = 2;
    else this.dangerLevel = 3;

    this.beatInterval = 60 / this.bpm;
    this.beatStrength = 1 + normalizedBpm * 2.5;

    return this.bpm;
  }

  getPulseColor() {
    switch(this.dangerLevel) {
      case 0: 
        return { bg: '#3aff6c', shadow: '0 0 8px #3aff6c', label: 'Safe', color: '#3aff6c' };
      case 1: 
        return { bg: '#ffcc00', shadow: '0 0 12px #ffcc00', label: 'Alert', color: '#ffcc00' };
      case 2: 
        return { bg: '#ff8800', shadow: '0 0 16px #ff8800', label: 'Danger', color: '#ff8800' };
      case 3: 
        return { bg: '#ff1e2e', shadow: '0 0 20px #ff1e2e', label: 'Critical', color: '#ff1e2e' };
    }
  }

  getVignetteIntensity() {
    const normalized = (this.bpm - this.baseBpm) / (this.maxBpm - this.baseBpm);
    return Math.min(0.9, normalized * 1.2);
  }

  getHeartBarWidth() {
    const normalized = (this.bpm - this.baseBpm) / (this.maxBpm - this.baseBpm);
    return Math.min(100, Math.round(25 + normalized * 75));
  }
}

/* ==========================================================================
   2. PROCEDURAL 3D TEXTURE GENERATORS
   ========================================================================== */
class TextureFactory {
  static createWallTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#424945';
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = '#68726e';
    ctx.fillRect(0, 0, 512, 340);

    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.04)';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 5, 2 + Math.random() * 5);
    }

    ctx.fillStyle = '#1e1612';
    ctx.fillRect(0, 480, 512, 32);

    ctx.fillStyle = '#222624';
    ctx.fillRect(0, 335, 512, 10);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  }

  static createFloorTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#1c1e24';
    ctx.fillRect(0, 0, 512, 512);

    const tileSize = 64;
    for (let y = 0; y < 512; y += tileSize) {
      for (let x = 0; x < 512; x += tileSize) {
        if ((x / tileSize + y / tileSize) % 2 === 0) {
          ctx.fillStyle = '#2b2f3a';
          ctx.fillRect(x, y, tileSize, tileSize);
        }
        ctx.strokeStyle = '#121418';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, tileSize, tileSize);
      }
    }

    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 40; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * 512, Math.random() * 512);
      ctx.lineTo(Math.random() * 512, Math.random() * 512);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(16, 16);
    return texture;
  }

  static createCeilingTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#282a30';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = '#141518';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, 256, 256);

    ctx.fillStyle = '#1a1b20';
    for (let i = 0; i < 180; i++) {
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(16, 16);
    return texture;
  }

  static createChalkboardTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#1a261e';
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = '#3c2818';
    ctx.lineWidth = 14;
    ctx.strokeRect(0, 0, 512, 256);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.font = '24px "Special Elite", monospace';
    ctx.fillText("TIME: 3:00 AM", 40, 60);
    ctx.fillText("DETENTION IS FOREVER", 40, 110);
    ctx.fillText("GET TO THE DUSTER...", 40, 160);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(320, 40);
    ctx.lineTo(470, 210);
    ctx.stroke();

    return new THREE.CanvasTexture(canvas);
  }

  static createLockerTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#26343c';
    ctx.fillRect(0, 0, 256, 512);

    const lw = 256 / 3;
    for (let i = 0; i < 3; i++) {
      const x = i * lw;
      ctx.strokeStyle = '#12191d';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, 4, lw - 4, 504);

      ctx.fillStyle = '#0f1418';
      for (let v = 0; v < 5; v++) {
        ctx.fillRect(x + 12, 40 + v * 12, lw - 24, 4);
      }

      ctx.fillStyle = '#b0b8c4';
      ctx.fillRect(x + lw - 18, 240, 8, 30);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  }

  /* Secret Easter Egg Desk: "ابراهيم أنور" (Ibrahim Anwar) - 2026 */
  static createCarvedDeskTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#261710';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 512; i += 4) {
      const shade = 32 + Math.floor(Math.sin(i * 0.08) * 8) + Math.floor(Math.random() * 6);
      ctx.fillStyle = `rgb(${shade + 10}, ${shade}, ${Math.max(10, shade - 8)})`;
      ctx.fillRect(0, i, 512, 3);
    }

    ctx.strokeStyle = '#140a06';
    ctx.lineWidth = 14;
    ctx.strokeRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 35; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * 512, Math.random() * 512);
      ctx.lineTo(Math.random() * 512, Math.random() * 512);
      ctx.stroke();
    }

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.strokeStyle = '#422818';
    ctx.lineWidth = 3;
    ctx.strokeRect(88, 160, 336, 190);

    ctx.strokeStyle = '#0e0603';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(94, 166, 324, 178);

    // Arabic Name
    ctx.font = 'bold 44px "Cinzel", "Traditional Arabic", serif';
    ctx.fillStyle = '#0a0402';
    ctx.fillText('ابراهيم أنور', 256 + 2, 218 + 2);
    ctx.fillStyle = '#d49b32';
    ctx.fillText('ابراهيم أنور', 256, 218);

    // English Name - 2026
    ctx.font = 'bold 22px "Cinzel", serif';
    ctx.fillStyle = '#0a0402';
    ctx.fillText('IBRAHIM ANWAR - 2026', 256 + 1.5, 272 + 1.5);
    ctx.fillStyle = '#f0c242';
    ctx.fillText('IBRAHIM ANWAR - 2026', 256, 272);

    // Tag
    ctx.font = 'bold 13px "Inter", monospace';
    ctx.fillStyle = '#080302';
    ctx.fillText('• LEAD DEVELOPER •', 256 + 1, 312 + 1);
    ctx.fillStyle = '#b89052';
    ctx.fillText('• LEAD DEVELOPER •', 256, 312);

    ctx.restore();

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  }
}

/* ==========================================================================
   3. 3D SCHOOL MAP LAYOUT & CELL DEFINITIONS
   ========================================================================== */
const CELL_SIZE = 4.0;
const WALL_HEIGHT = 3.6;

const SCHOOL_GRID = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 2, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 4, 4, 4, 1],
  [1, 2, 2, 2, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 4, 4, 4, 1],
  [1, 2, 2, 2, 0, 0, 1, 3, 3, 1, 0, 0, 1, 3, 3, 1, 0, 0, 4, 4, 4, 1],
  [1, 1, 1, 0, 1, 0, 1, 3, 3, 1, 0, 0, 1, 3, 3, 1, 0, 1, 0, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1],
  [1, 3, 3, 0, 1, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 1, 0, 3, 3, 1],
  [1, 3, 3, 0, 1, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 1, 0, 3, 3, 1],
  [1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 5, 5, 5, 1, 0, 1, 4, 4, 1, 0, 0, 1, 4, 4, 1, 0, 1, 2, 2, 2, 1],
  [1, 5, 5, 5, 0, 0, 0, 4, 4, 0, 0, 0, 0, 4, 4, 0, 0, 0, 2, 2, 2, 1],
  [1, 5, 5, 5, 1, 0, 1, 4, 4, 1, 0, 0, 1, 4, 4, 1, 0, 1, 2, 2, 2, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
];

const GRID_ROWS = SCHOOL_GRID.length;
const GRID_COLS = SCHOOL_GRID[0].length;

/* ==========================================================================
   3.5 CINEMATIC DIRECTOR - 14 SECOND 3D CAMERA OPENING
   ========================================================================== */
class CinematicDirector {
  /**
   * Timeline phases, played in this exact order (14 seconds total):
   *
   *  1. AWAKENING     (3s) Screen is pure black with a distant heartbeat and a
   *                        low ambient drone. Very slow fade from black while
   *                        the camera lies at y=0.2 staring straight up at the
   *                        ceiling, then slowly dollies up to y=1.7.
   *  2. ESTABLISHING  (4s) Corridor flythrough (rows 5-6):
   *                        (2*CELL, 2.5, 11*CELL) -> (11*CELL, 2.5, 5*CELL),
   *                        looking toward the exit gate, with a slight
   *                        handheld sine/cosine wobble (amplitude 0.05).
   *  3. DESK REVEAL   (3s) Move onto the detention desk and tilt down until the
   *                        carved "ابراهيم أنور / IBRAHIM ANWAR - 2026"
   *                        signature is clearly readable; final 1s is a hold.
   *  4. SPECTER       (2s) Hard cut to a doorway where the existing specter
   *                        stands still with glowing red eyes. The whisper
   *                        swells; after 1s the mesh is hidden and it cuts.
   *  5. RETURN / FP   (2s) Smooth lerp/slerp back to the player spawn with yaw
   *                        0; the eyelids slide open and gameplay resumes.
   *
   * Each entry is { duration, from, to, lookAt, onEnter?, onExit? }. Optional
   * extras used here: lookFrom, hold, cut, wobble, fadeFromBlack, onUpdate.
   * All math objects are allocated once and reused - no temporary meshes or
   * lights are created, so there is nothing extra to dispose.
   */
  constructor({ scene, camera, specter, deskPosition, exitGatePosition, audio }) {
    this.scene = scene;
    this.camera = camera;
    this.specter = specter;
    this.deskPosition = deskPosition;
    this.exitGatePosition = exitGatePosition;
    this.audio = audio;

    this.overlay = document.getElementById('cinematic-overlay');
    this.skipButton = document.getElementById('btn-skip-cinematic');

    // Reusable math objects (allocated once, never per-frame).
    this._lookTarget = new THREE.Vector3();
    this._lookMatrix = new THREE.Matrix4();
    this._targetQuat = new THREE.Quaternion();
    this._phaseStartQuat = new THREE.Quaternion();

    this.timeline = this._buildTimeline();

    this.playing = false;
    this.skipped = false;
    this.phaseIndex = -1;
    this.phaseElapsed = 0;
    this.elapsed = 0;
    this.rafId = null;
    this.lastTickTime = 0;
    this.onComplete = null;
    this.resolvePlay = null;
    this._savedSpecter = null;
    this._lastHeartbeatAt = 0;
    this._specterVanished = false;

    this._bindSkipButton();
  }

  /* Manual easing - no GSAP / anime.js. */
  easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  _buildTimeline() {
    const CELL = CELL_SIZE;
    const spawn = { x: 2 * CELL + CELL / 2, y: 1.7, z: 13 * CELL + CELL / 2 };

    const desk = this.deskPosition ? {
      x: this.deskPosition.x,
      y: (typeof this.deskPosition.y === 'number' ? this.deskPosition.y : 0.85),
      z: this.deskPosition.z
    } : { x: 2 * CELL + CELL / 2, y: 0.85, z: 12 * CELL + CELL / 2 - 0.7 };

    const gate = this.exitGatePosition ? {
      x: this.exitGatePosition.x, y: 2.0, z: this.exitGatePosition.z
    } : { x: 11 * CELL + CELL / 2, y: 2.0, z: CELL / 2 };

    const doorway = { x: 11 * CELL, y: 1.7, z: 5 * CELL + CELL / 2 };
    const specterCamFrom = { x: doorway.x - 1.0, y: 1.75, z: doorway.z + 4.6 };
    const specterCamTo = { x: doorway.x + 0.3, y: 1.75, z: doorway.z + 3.8 };
    const specterGaze = { x: doorway.x, y: 2.35, z: doorway.z };
    const ceiling = { x: spawn.x, y: WALL_HEIGHT + 2.4, z: spawn.z - 0.05 };

    return [
      {
        name: 'AWAKENING',
        duration: 3.0,
        from: { x: spawn.x, y: 0.2, z: spawn.z },
        to: { x: spawn.x, y: 1.7, z: spawn.z },
        lookFrom: ceiling,
        lookAt: ceiling,
        cut: true,
        fadeFromBlack: true,
        onEnter: () => this._beginAwakening(),
        onUpdate: () => this._awakeningUpdate()
      },
      {
        name: 'ESTABLISHING',
        duration: 4.0,
        from: { x: 2 * CELL, y: 2.5, z: 11 * CELL },
        to: { x: 11 * CELL, y: 2.5, z: 5 * CELL },
        lookFrom: gate,
        lookAt: gate,
        wobble: 0.05,
        onEnter: () => this._clearFade()
      },
      {
        name: 'DESK_REVEAL',
        duration: 3.0,
        hold: 1.0,
        cut: true,
        from: { x: desk.x + 0.6, y: 2.55, z: desk.z + 2.2 },
        to: { x: desk.x, y: 1.72, z: desk.z + 0.72 },
        lookFrom: { x: desk.x + 0.2, y: 2.35, z: desk.z + 2.2 },
        lookAt: { x: desk.x, y: desk.y, z: desk.z + 0.02 }
      },
      {
        name: 'SPECTER_GLIMPSE',
        duration: 2.0,
        cut: true,
        from: specterCamFrom,
        to: specterCamTo,
        lookFrom: specterGaze,
        lookAt: specterGaze,
        onEnter: () => this._revealSpecter(doorway),
        onUpdate: (phase, progress) => {
          if (!this._specterVanished && progress >= 0.5) {
            this._specterVanished = true;
            this._hideSpecter();
            this._cutWhisper();
          }
        },
        onExit: () => this._hideSpecter()
      },
      {
        name: 'RETURN_TO_FIRST_PERSON',
        duration: 2.0,
        from: specterCamTo,
        to: spawn,
        lookFrom: specterGaze,
        lookAt: { x: spawn.x, y: spawn.y, z: spawn.z - 5 },
        onEnter: () => this._beginReturn(),
        onExit: () => this._finish()
      }
    ];
  }

  /* Starts the sequence. Callback fires once at the very end (also on skip). */
  play(onComplete) {
    if (this.playing) return Promise.resolve();

    this.onComplete = typeof onComplete === 'function' ? onComplete : null;
    this.playing = true;
    this.skipped = false;
    this.phaseIndex = -1;
    this.phaseElapsed = 0;
    this.elapsed = 0;
    this._specterVanished = false;
    this._saveSpecterState();
    this._prepareOverlay();

    return new Promise((resolve) => {
      this.resolvePlay = resolve;
      this._enterPhase(0);
      this.lastTickTime = performance.now();
      this.rafId = requestAnimationFrame((t) => this._tick(t));
    });
  }

  /* Skip button: instant click on desktop, 2-second hold on touch devices. */
  skip() {
    if (!this.playing) return;
    this.skipped = true;
    this._finish();
  }

  _bindSkipButton() {
    const btn = this.skipButton;
    if (!btn) return;

    const label = btn.querySelector('.skip-hold-label') || btn;
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    let holdTimer = null;

    const cancelHold = () => {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      btn.classList.remove('holding');
      label.textContent = 'SKIP INTRO';
    };

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isTouchDevice) this.skip();
    });

    btn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      e.stopPropagation();
      btn.classList.add('holding');
      label.textContent = 'HOLD TO SKIP';
      holdTimer = setTimeout(() => {
        holdTimer = null;
        this.skip();
      }, 2000);
    }, { passive: false });

    btn.addEventListener('touchend', (e) => {
      e.preventDefault();
      cancelHold();
    }, { passive: false });

    btn.addEventListener('touchcancel', cancelHold, { passive: false });
  }

  _prepareOverlay() {
    if (this.overlay) {
      this.overlay.classList.remove('hidden', 'eyes-opening', 'eyes-closed');
      this.overlay.style.backgroundColor = 'rgba(0, 0, 0, 1)';
    }
    if (this.skipButton) {
      this.skipButton.style.display = '';
      this.skipButton.classList.remove('holding');
      const label = this.skipButton.querySelector('.skip-hold-label') || this.skipButton;
      label.textContent = 'SKIP INTRO';
    }
  }

  _clearFade() {
    if (this.overlay) this.overlay.style.backgroundColor = 'rgba(0, 0, 0, 0)';
  }

  _setDroneLevel(level) {
    const a = this.audio;
    if (a && a.ctx && a.ambientGain) {
      a.ambientGain.gain.setTargetAtTime(level, a.ctx.currentTime, 0.35);
    }
  }

  _beginAwakening() {
    this._lastHeartbeatAt = performance.now();
    if (this.audio) {
      if (typeof this.audio.resume === 'function') this.audio.resume();
      this.audio.playHeartbeat(0.6);
      this._setWhisper(0);
      this._setDroneLevel(0.09); // low ambient drone under the heartbeat
    }
    if (this.overlay) this.overlay.style.backgroundColor = 'rgba(0, 0, 0, 1)';
  }

  _awakeningUpdate() {
    const now = performance.now();
    if (now - this._lastHeartbeatAt >= 1050) {
      this._lastHeartbeatAt = now;
      if (this.audio) this.audio.playHeartbeat(0.5);
    }
  }

  _setWhisper(intensity) {
    if (this.audio && typeof this.audio.updateMonsterProximity === 'function') {
      this.audio.updateMonsterProximity(intensity);
    }
  }

  _cutWhisper() {
    const a = this.audio;
    if (a && a.ctx && a.whisperGain) {
      const t = a.ctx.currentTime;
      a.whisperGain.gain.cancelScheduledValues(t);
      a.whisperGain.gain.setTargetAtTime(0.015, t, 0.06);
    }
  }

  _revealSpecter(doorway) {
    this._specterVanished = false;
    const s = this.specter;
    if (!s) return;

    this._setWhisper(1.0); // sharp rise as the specter appears
    s.isChasing = false;   // it only stares - AI must not chase yet
    s.position.set(doorway.x, 1.7, doorway.z);
    if (s.targetPos) s.targetPos.copy(s.position);

    if (s.mesh) {
      s.mesh.position.set(doorway.x, 0.9, doorway.z);
      s.mesh.visible = true;
      s.mesh.lookAt(this.camera.position.x, 0.9, this.camera.position.z);
    }
    if (s.light) {
      s.light.visible = true;
      s.light.intensity = 2.6; // red eyes glowing brighter for the glimpse
    }
  }

  _hideSpecter() {
    const s = this.specter;
    if (!s) return;
    if (s.mesh) s.mesh.visible = false;
    if (s.light) {
      s.light.visible = false;
      s.light.intensity = 1.6;
    }
  }

  _beginReturn() {
    const ov = this.overlay;
    if (ov) {
      // Snap the eyelids shut, force a reflow, then slide them open (Phase 5).
      ov.classList.add('eyes-closed');
      void ov.offsetWidth;
      ov.classList.remove('eyes-closed');
      ov.classList.add('eyes-opening');
    }
    if (this.skipButton) this.skipButton.style.display = 'none';
    if (this.audio && typeof this.audio.playFlashlightToggle === 'function') {
      this.audio.playFlashlightToggle();
    }
  }

  _saveSpecterState() {
    const s = this.specter;
    if (!s) {
      this._savedSpecter = null;
      return;
    }
    this._savedSpecter = {
      position: s.position.clone(),
      targetPos: s.targetPos ? s.targetPos.clone() : null,
      visible: !!(s.mesh && s.mesh.visible),
      lightVisible: !!(s.light && s.light.visible),
      lightIntensity: s.light ? s.light.intensity : 1.6,
      isChasing: !!s.isChasing
    };
  }

  _restoreSpecterState() {
    const s = this.specter;
    const saved = this._savedSpecter;
    if (!s || !saved) return;

    s.position.copy(saved.position);
    if (saved.targetPos && s.targetPos) s.targetPos.copy(saved.targetPos);
    s.isChasing = saved.isChasing;
    if (s.mesh) {
      s.mesh.visible = saved.visible;
      s.mesh.position.set(saved.position.x, 0.9, saved.position.z);
    }
    if (s.light) {
      s.light.visible = saved.lightVisible;
      s.light.intensity = saved.lightIntensity;
    }
  }

  _enterPhase(index) {
    if (index >= this.timeline.length) {
      this._finish();
      return;
    }
    this.phaseIndex = index;
    this.phaseElapsed = 0;
    const phase = this.timeline[index];
    this._phaseStartQuat.copy(this.camera.quaternion);
    this._applyPhase(phase, 0);
    if (phase.onEnter) phase.onEnter();
  }

  _tick(now) {
    if (!this.playing) return;

    const dt = Math.min(Math.max((now - this.lastTickTime) / 1000, 0), 0.1);
    this.lastTickTime = now;
    this.phaseElapsed += dt;
    this.elapsed += dt;

    const phase = this.timeline[this.phaseIndex];
    if (!phase) {
      this._finish();
      return;
    }

    if (this.phaseElapsed >= phase.duration) {
      if (phase.onExit) phase.onExit();
      this._enterPhase(this.phaseIndex + 1);
    } else {
      this._applyPhase(phase, this.phaseElapsed);
    }

    if (this.playing) {
      this.rafId = requestAnimationFrame((t) => this._tick(t));
    }
  }

  _applyPhase(phase, phaseElapsed) {
    const moveDuration = Math.max(0.001, phase.duration - (phase.hold || 0));
    const raw = Math.min(1, phaseElapsed / moveDuration);
    const e = this.easeInOutCubic(raw);

    const a = phase.from;
    const b = phase.to;
    let px = a.x + (b.x - a.x) * e;
    let py = a.y + (b.y - a.y) * e;
    let pz = a.z + (b.z - a.z) * e;

    if (phase.wobble) {
      const t = performance.now() * 0.001;
      const w = phase.wobble;
      px += Math.sin(t * 6.3) * w;
      py += Math.cos(t * 8.1) * w;
      pz += Math.sin(t * 4.7) * w * 0.5;
    }

    this.camera.position.set(px, py, pz);

    const lookFrom = phase.lookFrom || phase.lookAt;
    const lookTo = phase.lookAt;
    this._lookTarget.set(
      lookFrom.x + (lookTo.x - lookFrom.x) * e,
      lookFrom.y + (lookTo.y - lookFrom.y) * e,
      lookFrom.z + (lookTo.z - lookFrom.z) * e
    );

    // Matrix4.lookAt uses the camera convention (-Z faces the target).
    this._lookMatrix.lookAt(this.camera.position, this._lookTarget, this.camera.up);
    this._targetQuat.setFromRotationMatrix(this._lookMatrix);
    if (phase.cut) {
      this.camera.quaternion.copy(this._targetQuat);
    } else {
      this.camera.quaternion.copy(this._phaseStartQuat).slerp(this._targetQuat, e);
    }

    if (phase.fadeFromBlack && this.overlay) {
      // Squared easing keeps the screen almost black for the first half.
      const alpha = 1 - e * e;
      this.overlay.style.backgroundColor = `rgba(0, 0, 0, ${alpha.toFixed(3)})`;
    }

    if (phase.onUpdate) phase.onUpdate(phase, raw);
  }

  _finish() {
    if (!this.playing) return;
    this.playing = false;

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    // Snap exactly to the end of Phase 5 (player spawn, yaw = 0).
    const last = this.timeline[this.timeline.length - 1];
    this.camera.position.set(last.to.x, last.to.y, last.to.z);
    this._lookTarget.set(last.lookAt.x, last.lookAt.y, last.lookAt.z);
    this._lookMatrix.lookAt(this.camera.position, this._lookTarget, this.camera.up);
    this.camera.quaternion.setFromRotationMatrix(this._lookMatrix);

    if (this.overlay) {
      this.overlay.style.backgroundColor = 'rgba(0, 0, 0, 0)';
      this.overlay.classList.add('eyes-opening');
      this.overlay.classList.remove('eyes-closed');
    }
    if (this.skipButton) this.skipButton.style.display = '';

    this._restoreSpecterState();
    this._setWhisper(0);
    this._setDroneLevel(0.18); // restore the normal gameplay drone level

    const cb = this.onComplete;
    this.onComplete = null;
    if (cb) cb();
    if (this.resolvePlay) {
      this.resolvePlay();
      this.resolvePlay = null;
    }
  }
}

/* ==========================================================================
   4. MAIN 3D SURVIVAL HORROR GAME ENGINE
   ========================================================================== */
class MidnightDetention3D {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.audio = new HorrorAudioEngine();

    this.state = 'START';
    this.startTime = 0;
    this.entityEncounters = 0;
    this.isSettingsOpen = false;

    this.ghostAIEnabled = false;

    this.scene = null;
    this.camera = null;
    this.renderer = null;

    this.flashlight = null;
    this.flashlightTarget = null;
    this.ambientLight = null;
    this.playerLight = null;
    this.dawnSunlight = null;
    this.isFlashlightOn = true;
    this.flickerIntensity = 0;

    this.player = {
      position: new THREE.Vector3(2 * CELL_SIZE + CELL_SIZE / 2, 1.7, 13 * CELL_SIZE + CELL_SIZE / 2),
      rotation: new THREE.Euler(0, 0, 0, 'YXZ'),
      speed: 4.8,
      radius: 0.55,
      isMoving: false,
      stepTimer: 0,
      headBob: 0
    };

    this.moveInput = {
      forward: false,
      backward: false,
      left: false,
      right: false
    };

    this.isPointerLocked = false;
    this.touchLookZone = document.getElementById('touch-look-zone');
    this.touchStart = { x: 0, y: 0 };

    this.colliders = [];

    this.keyObjects = [];
    this.keyData = [
      { id: 0, name: "Detention Teacher's Key", cellX: 3, cellZ: 13, collected: false },
      { id: 1, name: "Science Lab Master Key", cellX: 19, cellZ: 2, collected: false },
      { id: 2, name: "Library Archive Key", cellX: 2, cellZ: 2, collected: false },
      { id: 3, name: "Principal's Golden Key", cellX: 19, cellZ: 13, collected: false }
    ];

    this.easterEggDesk = null;
    this.easterEggDeskPos = null;

    this.exitGateMesh = null;
    this.exitCollider = null;
    this.gateRuneMeshes = [];
    this.doorsOpened = false;
    this.daciaDusterMesh = null;
    this.daciaDusterPos = null;

    this.specter = {
      mesh: null,
      eyes: null,
      light: null,
      position: new THREE.Vector3(11 * CELL_SIZE, 1.7, 4 * CELL_SIZE),
      targetPos: new THREE.Vector3(11 * CELL_SIZE, 1.7, 4 * CELL_SIZE),
      speed: 3.2,
      chaseSpeed: 5.6,
      isChasing: false,
      patrolTimer: 0,
      bobTimer: 0,
      radius: 0.8
    };

    // Heartbeat system
    this.heartbeat = new HeartbeatSystem();

    this.ui = {
      startOverlay: document.getElementById('start-overlay'),
      settingsOverlay: document.getElementById('settings-overlay'),
      cinematicOverlay: document.getElementById('cinematic-overlay'),
      skipCinematicButton: document.getElementById('btn-skip-cinematic'),
      crosshair: document.getElementById('crosshair'),
      hud: document.getElementById('hud'),
      hudSettings: document.getElementById('btn-hud-settings'),
      objectiveText: document.getElementById('objective-text'),
      keyCount: document.getElementById('key-count'),
      keySlots: [
        document.getElementById('slot-0'),
        document.getElementById('slot-1'),
        document.getElementById('slot-2'),
        document.getElementById('slot-3')
      ],
      bpmDisplay: document.getElementById('bpm-display'),
      pulseDot: document.getElementById('pulse-dot'),
      heartBarFill: document.getElementById('heart-bar-fill'),
      heartbeatVignette: document.getElementById('heartbeat-vignette'),
      interactionPrompt: document.getElementById('interaction-prompt'),
      promptLabel: document.getElementById('prompt-label'),
      promptIcon: document.getElementById('prompt-icon'),
      alertBanner: document.getElementById('alert-banner'),
      alertIcon: document.getElementById('alert-icon'),
      alertText: document.getElementById('alert-text'),
      pointerLockHint: document.getElementById('pointer-lock-hint'),
      jumpscareOverlay: document.getElementById('jumpscare-overlay'),
      gameoverOverlay: document.getElementById('gameover-overlay'),
      finalKeys: document.getElementById('final-keys'),
      finalSurvivalTime: document.getElementById('final-survival-time'),
      winOverlay: document.getElementById('win-overlay'),
      winSurvivalTime: document.getElementById('win-survival-time'),
      mobileControls: document.getElementById('mobile-controls'),
      toggleSound: document.getElementById('toggle-sound'),
      toggleGhost: document.getElementById('toggle-ghost'),
      volumeSlider: document.getElementById('volume-slider'),
      volumeValue: document.getElementById('volume-value')
    };

    this.lastHeartbeatTime = 0;
    this.shakeTimer = 0;
    this.shakeStrength = 0;
    this.alertTimeout = null;
    this.alertFadeTimeout = null;

    this.initThree();
    this.buildSchoolEnvironment();
    this.buildDaciaDuster2019();
    this.createKeys();
    this.createSpecter();

    // Reuses the existing specter / desk / gate meshes - creates no new ones.
    this.cinematicDirector = new CinematicDirector({
      scene: this.scene,
      camera: this.camera,
      specter: this.specter,
      deskPosition: this.easterEggDeskPos,
      exitGatePosition: this.exitGateMesh ? this.exitGateMesh.position : null,
      audio: this.audio
    });

    this.setupEvents();
    this.setupSettingsEvents();

    this.lastFrameTime = performance.now();
    requestAnimationFrame(this.renderLoop.bind(this));
  }

  /* ==========================================================================
     5. THREE.JS INITIALIZATION
     ========================================================================== */
  initThree() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x020205, 0.052);

    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      140
    );
    this.camera.position.copy(this.player.position);
    this.camera.rotation.copy(this.player.rotation);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.ambientLight = new THREE.AmbientLight(0x080c14, 0.14);
    this.scene.add(this.ambientLight);

    this.dawnSunlight = new THREE.DirectionalLight(0xffdf95, 1.4);
    this.dawnSunlight.position.set(46, 12, -22);
    this.dawnSunlight.castShadow = true;
    this.dawnSunlight.shadow.mapSize.width = 1024;
    this.dawnSunlight.shadow.mapSize.height = 1024;
    this.scene.add(this.dawnSunlight);

    this.flashlight = new THREE.SpotLight(0xfffae8, 4.2, 34, Math.PI / 5.2, 0.42, 1.25);
    this.flashlight.position.set(0.2, -0.2, -0.1);
    this.flashlight.castShadow = true;
    this.flashlight.shadow.mapSize.width = 1024;
    this.flashlight.shadow.mapSize.height = 1024;
    this.flashlight.shadow.camera.near = 0.2;
    this.flashlight.shadow.camera.far = 34;

    this.flashlightTarget = new THREE.Object3D();
    this.flashlightTarget.position.set(0, 0, -5);
    this.camera.add(this.flashlightTarget);
    this.flashlight.target = this.flashlightTarget;
    this.camera.add(this.flashlight);

    this.playerLight = new THREE.PointLight(0xfffae8, 0.25, 4.5);
    this.playerLight.position.set(0, -0.2, 0);
    this.camera.add(this.playerLight);

    this.scene.add(this.camera);
  }

  /* ==========================================================================
     6. CREATIVE 3D SCHOOL ENVIRONMENT (4 THEMATIC ROOMS)
     ========================================================================== */
  buildSchoolEnvironment() {
    const wallTex = TextureFactory.createWallTexture();
    const floorTex = TextureFactory.createFloorTexture();
    const ceilingTex = TextureFactory.createCeilingTexture();
    const lockerTex = TextureFactory.createLockerTexture();

    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.85, metalness: 0.1 });
    const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.7, metalness: 0.2 });
    const ceilingMat = new THREE.MeshStandardMaterial({ map: ceilingTex, roughness: 0.9, metalness: 0.05 });

    const floorGeo = new THREE.PlaneGeometry(GRID_COLS * CELL_SIZE, GRID_ROWS * CELL_SIZE);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set((GRID_COLS * CELL_SIZE) / 2, 0, (GRID_ROWS * CELL_SIZE) / 2);
    floorMesh.receiveShadow = true;
    this.scene.add(floorMesh);

    const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.9 });
    const outsideGeo = new THREE.PlaneGeometry(GRID_COLS * CELL_SIZE, 24);
    const outsideFloor = new THREE.Mesh(outsideGeo, asphaltMat);
    outsideFloor.rotation.x = -Math.PI / 2;
    outsideFloor.position.set((GRID_COLS * CELL_SIZE) / 2, 0, -10);
    outsideFloor.receiveShadow = true;
    this.scene.add(outsideFloor);

    const ceilingMesh = new THREE.Mesh(floorGeo, ceilingMat);
    ceilingMesh.rotation.x = Math.PI / 2;
    ceilingMesh.position.set((GRID_COLS * CELL_SIZE) / 2, WALL_HEIGHT, (GRID_ROWS * CELL_SIZE) / 2);
    this.scene.add(ceilingMesh);

    const wallGeo = new THREE.BoxGeometry(CELL_SIZE, WALL_HEIGHT, CELL_SIZE);

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = SCHOOL_GRID[r][c];
        const cx = c * CELL_SIZE + CELL_SIZE / 2;
        const cz = r * CELL_SIZE + CELL_SIZE / 2;

        if (cell === 1) {
          const wallMesh = new THREE.Mesh(wallGeo, wallMat);
          wallMesh.position.set(cx, WALL_HEIGHT / 2, cz);
          wallMesh.castShadow = true;
          wallMesh.receiveShadow = true;
          this.scene.add(wallMesh);
          this.colliders.push(new THREE.Box3().setFromObject(wallMesh));

          if ((r === 5 || r === 6 || r === 11) && Math.random() < 0.45) {
            const lockerMat = new THREE.MeshStandardMaterial({ map: lockerTex, roughness: 0.5, metalness: 0.6 });
            const lockerMesh = new THREE.Mesh(new THREE.BoxGeometry(CELL_SIZE * 0.8, 2.2, 0.4), lockerMat);
            lockerMesh.position.set(cx, 1.1, cz + (r === 5 ? 1.8 : -1.8));
            lockerMesh.castShadow = true;
            this.scene.add(lockerMesh);
          }
        } else if (cell === 8) {
          this.buildMainExitGate(cx, cz);
        } else if (cell === 5 && r === 12 && c === 2) {
          const chalkTex = TextureFactory.createChalkboardTexture("DETENTION ROOM - TEACHER'S DESK");
          const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshStandardMaterial({ map: chalkTex }));
          boardMesh.position.set(cx, 2.0, cz - 1.95);
          this.scene.add(boardMesh);
          this.createSecretDesk(cx, cz - 0.7);
        } else if (cell === 4 && r === 2 && c === 19) {
          const chalkTex = TextureFactory.createChalkboardTexture("SCIENCE LAB - SPECIMENS");
          const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshStandardMaterial({ map: chalkTex }));
          boardMesh.position.set(cx, 2.0, cz - 1.95);
          this.scene.add(boardMesh);
          this.createScienceLabTable(cx, cz);
        } else if (cell === 3 && r === 2 && c === 2) {
          this.createBookshelf(cx - 1.2, cz);
          this.createBookshelf(cx + 1.2, cz);
        } else if (cell === 6 && r === 13 && c === 19) {
          this.createPrincipalOffice(cx, cz);
        }
      }
    }
  }

  /* Room 1 Desk: Ibrahim Anwar - 2026 Signature */
  createSecretDesk(x, z) {
    const deskGroup = new THREE.Group();
    const carvedTex = TextureFactory.createCarvedDeskTexture();
    const woodMat = new THREE.MeshStandardMaterial({ map: carvedTex, roughness: 0.65, metalness: 0.15 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x111115, metalness: 0.7, roughness: 0.4 });

    const topMesh = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 1.0), woodMat);
    topMesh.position.y = 0.85;
    topMesh.castShadow = true;
    deskGroup.add(topMesh);

    [-0.7, 0.7].forEach(lx => {
      [-0.35, 0.35].forEach(lz => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85), metalMat);
        leg.position.set(lx, 0.425, lz);
        leg.castShadow = true;
        deskGroup.add(leg);
      });
    });

    deskGroup.position.set(x, 0, z);
    this.scene.add(deskGroup);
    this.colliders.push(new THREE.Box3().setFromObject(deskGroup));
    this.easterEggDeskPos = new THREE.Vector3(x, 0.85, z);
  }

  /* Room 2: Science Lab Table with Jars */
  createScienceLabTable(x, z) {
    const group = new THREE.Group();
    const slateMat = new THREE.MeshStandardMaterial({ color: 0x181c20, roughness: 0.5 });
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 1.1), slateMat);
    top.position.y = 0.9;
    top.castShadow = true;
    group.add(top);

    const jarMat = new THREE.MeshStandardMaterial({ color: 0x3aff6c, transparent: true, opacity: 0.65, emissive: 0x0a3312 });
    [-0.4, 0.0, 0.4].forEach((jx, idx) => {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.25), jarMat);
      jar.position.set(jx, 1.05, (idx % 2 === 0 ? -0.2 : 0.2));
      group.add(jar);
    });

    group.position.set(x, 0, z);
    this.scene.add(group);
    this.colliders.push(new THREE.Box3().setFromObject(group));
  }

  /* Room 3: Library Bookshelf */
  createBookshelf(x, z) {
    const group = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x2c1a12, roughness: 0.8 });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 0.5), woodMat);
    frame.position.y = 1.3;
    frame.castShadow = true;
    group.add(frame);

    group.position.set(x, 0, z);
    this.scene.add(group);
    this.colliders.push(new THREE.Box3().setFromObject(group));
  }

  /* Room 4: Principal's Executive Office */
  createPrincipalOffice(x, z) {
    const group = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x3d1c12, roughness: 0.7 });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.85, 1.2), woodMat);
    desk.position.y = 0.425;
    desk.castShadow = true;
    group.add(desk);

    const safeMat = new THREE.MeshStandardMaterial({ color: 0x22262c, metalness: 0.8, roughness: 0.3 });
    const safe = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.1, 0.7), safeMat);
    safe.position.set(1.4, 0.55, -0.6);
    safe.castShadow = true;
    group.add(safe);

    group.position.set(x, 0, z);
    this.scene.add(group);
    this.colliders.push(new THREE.Box3().setFromObject(group));
  }

  buildMainExitGate(x, z) {
    const gateGroup = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1a0f12, metalness: 0.8, roughness: 0.3 });
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x2d181c, metalness: 0.7, roughness: 0.4 });

    const frame = new THREE.Mesh(new THREE.BoxGeometry(CELL_SIZE, WALL_HEIGHT, 0.6), frameMat);
    frame.position.y = WALL_HEIGHT / 2;
    gateGroup.add(frame);

    const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(CELL_SIZE * 0.46, WALL_HEIGHT * 0.85, 0.15), doorMat);
    leftDoor.position.set(-CELL_SIZE * 0.23, WALL_HEIGHT * 0.45, 0);
    gateGroup.add(leftDoor);

    const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(CELL_SIZE * 0.46, WALL_HEIGHT * 0.85, 0.15), doorMat);
    rightDoor.position.set(CELL_SIZE * 0.23, WALL_HEIGHT * 0.45, 0);
    gateGroup.add(rightDoor);

    this.gateRuneMeshes = [];
    for (let i = 0; i < 4; i++) {
      const rune = new THREE.Mesh(
        new THREE.RingGeometry(0.08, 0.15, 16),
        new THREE.MeshBasicMaterial({ color: 0x333333, side: THREE.DoubleSide })
      );
      rune.position.set(-0.45 + i * 0.3, 1.6, 0.1);
      gateGroup.add(rune);
      this.gateRuneMeshes.push(rune);
    }

    gateGroup.position.set(x, 0, z);
    this.scene.add(gateGroup);
    this.exitGateMesh = gateGroup;

    this.exitCollider = new THREE.Box3().setFromObject(gateGroup);
    this.colliders.push(this.exitCollider);
  }

  /* ==========================================================================
     THE DACIA DUSTER 2019 GETAWAY CAR (3D MODEL)
     ========================================================================== */
  buildDaciaDuster2019() {
    const dusterGroup = new THREE.Group();

    const paintMat = new THREE.MeshStandardMaterial({
      color: 0xbe5212,
      metalness: 0.65,
      roughness: 0.3
    });

    const blackTrimMat = new THREE.MeshStandardMaterial({
      color: 0x161719,
      roughness: 0.9,
      metalness: 0.1
    });

    const silverMat = new THREE.MeshStandardMaterial({
      color: 0xabb0b8,
      metalness: 0.8,
      roughness: 0.25
    });

    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0c1118,
      metalness: 0.95,
      roughness: 0.1,
      transparent: true,
      opacity: 0.85
    });

    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.45, 4.2), blackTrimMat);
    lowerBody.position.y = 0.55;
    lowerBody.castShadow = true;
    dusterGroup.add(lowerBody);

    const frontSkid = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.22, 0.15), silverMat);
    frontSkid.position.set(0, 0.45, 2.12);
    dusterGroup.add(frontSkid);

    const rearSkid = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.22, 0.15), silverMat);
    rearSkid.position.set(0, 0.45, -2.12);
    dusterGroup.add(rearSkid);

    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.6, 4.1), paintMat);
    mainBody.position.y = 1.05;
    mainBody.castShadow = true;
    dusterGroup.add(mainBody);

    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 1.4), paintMat);
    hood.position.set(0, 1.25, 1.3);
    hood.rotation.x = 0.08;
    hood.castShadow = true;
    dusterGroup.add(hood);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.68, 2.4), glassMat);
    cabin.position.set(0, 1.62, -0.2);
    cabin.castShadow = true;
    dusterGroup.add(cabin);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 2.35), paintMat);
    roof.position.set(0, 1.98, -0.2);
    roof.castShadow = true;
    dusterGroup.add(roof);

    [-0.75, 0.75].forEach(rx => {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.2), silverMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(rx, 2.06, -0.2);
      dusterGroup.add(rail);
    });

    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.28, 0.1), blackTrimMat);
    grille.position.set(0, 1.1, 2.08);
    dusterGroup.add(grille);

    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [-0.75, 0.75].forEach(hx => {
      const lightMesh = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.22, 0.08), headlightMat);
      lightMesh.position.set(hx, 1.12, 2.08);
      dusterGroup.add(lightMesh);

      const headSpot = new THREE.SpotLight(0xfffae8, 3.0, 18, Math.PI / 4, 0.35);
      headSpot.position.set(hx, 1.12, 2.15);
      const spotTarget = new THREE.Object3D();
      spotTarget.position.set(hx, 0.2, 10);
      dusterGroup.add(spotTarget);
      headSpot.target = spotTarget;
      dusterGroup.add(headSpot);
    });

    const tailMat = new THREE.MeshBasicMaterial({ color: 0xff1e2e });
    [-0.75, 0.75].forEach(tx => {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.06), tailMat);
      tail.position.set(tx, 1.2, -2.07);
      dusterGroup.add(tail);
    });

    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.95 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xc4c7cc, metalness: 0.8, roughness: 0.3 });

    const wheelPositions = [
      { x: -0.98, z: 1.35 },
      { x: 0.98, z: 1.35 },
      { x: -0.98, z: -1.35 },
      { x: 0.98, z: -1.35 }
    ];

    wheelPositions.forEach(wp => {
      const wheelGroup = new THREE.Group();

      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 16), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      wheelGroup.add(tire);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.29, 12), rimMat);
      rim.rotation.z = Math.PI / 2;
      wheelGroup.add(rim);

      wheelGroup.position.set(wp.x, 0.42, wp.z);
      dusterGroup.add(wheelGroup);
    });

    dusterGroup.position.set(46.0, 0, -6.5);
    dusterGroup.rotation.y = Math.PI;

    this.scene.add(dusterGroup);
    this.daciaDusterMesh = dusterGroup;
    this.daciaDusterPos = new THREE.Vector3(46.0, 1.2, -6.5);
  }

  /* ==========================================================================
     7. 3D INTERACTIVE GOLDEN KEYS
     ========================================================================== */
  createKeys() {
    this.keyData.forEach((k) => {
      const keyGroup = new THREE.Group();
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        metalness: 0.95,
        roughness: 0.2,
        emissive: 0x443300
      });

      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 12, 24), goldMat);
      handle.rotation.x = Math.PI / 2;
      keyGroup.add(handle);

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.32), goldMat);
      shaft.position.z = 0.2;
      shaft.rotation.x = Math.PI / 2;
      keyGroup.add(shaft);

      const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.03), goldMat);
      tooth1.position.set(0, -0.04, 0.32);
      keyGroup.add(tooth1);

      const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, 0.03), goldMat);
      tooth2.position.set(0, -0.03, 0.26);
      keyGroup.add(tooth2);

      const keyLight = new THREE.PointLight(0xffd700, 0.8, 2.5);
      keyLight.position.set(0, 0, 0);
      keyGroup.add(keyLight);

      const worldX = k.cellX * CELL_SIZE + CELL_SIZE / 2;
      const worldZ = k.cellZ * CELL_SIZE + CELL_SIZE / 2;
      keyGroup.position.set(worldX, 1.0, worldZ);

      this.scene.add(keyGroup);
      this.keyObjects.push({ data: k, group: keyGroup, light: keyLight });
    });
  }

  /* ==========================================================================
     8. 3D SPECTER / ENTITY
     ========================================================================== */
  createSpecter() {
    const specterGroup = new THREE.Group();

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x050102,
      roughness: 0.9,
      metalness: 0.1,
      transparent: true,
      opacity: 0.92
    });

    const bodyMesh = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.2, 16), bodyMat);
    bodyMesh.position.y = 1.1;
    bodyMesh.rotation.x = Math.PI;
    specterGroup.add(bodyMesh);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), bodyMat);
    headMesh.position.y = 2.0;
    specterGroup.add(headMesh);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff1e2e });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), eyeMat);
    eyeL.position.set(-0.14, 2.05, 0.32);
    specterGroup.add(eyeL);

    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), eyeMat);
    eyeR.position.set(0.14, 2.05, 0.32);
    specterGroup.add(eyeR);

    const specterLight = new THREE.PointLight(0xff1e2e, 1.6, 6.5);
    specterLight.position.set(0, 2.0, 0.3);
    specterGroup.add(specterLight);

    specterGroup.position.copy(this.specter.position);
    this.scene.add(specterGroup);

    this.specter.mesh = specterGroup;
    this.specter.light = specterLight;
  }

  /* ==========================================================================
     UNIVERSAL TAP & CLICK BINDER (FIXED FOR MOBILE)
     ========================================================================== */
  bindTapOrClick(target, callback) {
    const el = (typeof target === 'string') ? document.getElementById(target) : target;
    if (!el) return;

    let touchHandled = false;

    const execute = (e) => {
      if (this.audio && typeof this.audio.init === 'function') {
        this.audio.init();
      }
      callback(e);
    };

    // Use touchstart for immediate response on mobile
    el.addEventListener('touchstart', (e) => {
      e.preventDefault();
      e.stopPropagation();
      touchHandled = true;
      el.dataset.touchHandled = 'true';
      execute(e);
    }, { passive: false });

    el.addEventListener('touchend', (e) => {
      e.preventDefault();
      setTimeout(() => {
        touchHandled = false;
        delete el.dataset.touchHandled;
      }, 300);
    }, { passive: false });

    el.addEventListener('touchcancel', () => {
      touchHandled = false;
      delete el.dataset.touchHandled;
    }, { passive: false });

    el.addEventListener('click', (e) => {
      if (touchHandled || el.dataset.touchHandled === 'true') {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      e.stopPropagation();
      execute(e);
    });
  }

  /* ==========================================================================
     9. MULTI-LAYOUT KEYBOARD & TOUCH CONTROLS
     ========================================================================== */
  setupEvents() {
    window.addEventListener('resize', () => this.onWindowResize());

    const handleKeyEvent = (e, isPressed) => {
      const code = e.code || "";
      const key = (e.key || "").toLowerCase();

      // Movement keys are ignored while the cinematic owns the camera/menu.
      if (this.state === 'PLAYING' && (code === 'KeyW' || code === 'KeyZ' || code === 'ArrowUp' || key === 'w' || key === 'z' || key === 'ص')) {
        this.moveInput.forward = isPressed;
        e.preventDefault();
      }
      if (this.state === 'PLAYING' && (code === 'KeyS' || code === 'ArrowDown' || key === 's' || key === 'س')) {
        this.moveInput.backward = isPressed;
        e.preventDefault();
      }
      if (this.state === 'PLAYING' && (code === 'KeyA' || code === 'KeyQ' || code === 'ArrowLeft' || key === 'a' || key === 'q' || key === 'ش')) {
        this.moveInput.left = isPressed;
        e.preventDefault();
      }
      if (this.state === 'PLAYING' && (code === 'KeyD' || code === 'ArrowRight' || key === 'd' || key === 'ي')) {
        this.moveInput.right = isPressed;
        e.preventDefault();
      }

      if (isPressed) {
        if (code === 'Escape' || key === 'escape') {
          this.toggleSettingsModal();
        }
        if (code === 'KeyF' || key === 'f' || key === 'ب') {
          if (this.state === 'PLAYING') this.toggleFlashlight();
        }
        if (code === 'KeyE' || key === 'e' || key === ' ' || key === 'ث') {
          if (this.state === 'PLAYING') this.handleInteraction();
        }
      }
    };

    window.addEventListener('keydown', (e) => handleKeyEvent(e, true));
    window.addEventListener('keyup', (e) => handleKeyEvent(e, false));

    this.canvas.addEventListener('click', () => {
      if (this.isSettingsOpen) return;
      if (this.state === 'PLAYING' && !this.isPointerLocked && !('ontouchstart' in window)) {
        this.canvas.requestPointerLock();
      } else if (this.state === 'PLAYING') {
        this.handleInteraction();
      }
    });

    document.addEventListener('pointerlockchange', () => {
      this.isPointerLocked = (document.pointerLockElement === this.canvas);
      if (this.isPointerLocked) {
        this.ui.pointerLockHint.classList.add('hidden');
      } else if (this.state === 'PLAYING' && !('ontouchstart' in window) && !this.isSettingsOpen) {
        this.ui.pointerLockHint.classList.remove('hidden');
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (this.isPointerLocked && this.state === 'PLAYING' && !this.isSettingsOpen) {
        const movementX = e.movementX || 0;
        const movementY = e.movementY || 0;
        this.rotateCamera(movementX * 0.0022, movementY * 0.0022);
      }
    });

    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    if (isTouchDevice) {
      this.ui.mobileControls.style.display = 'flex';
      this.ui.touchLookZone.style.display = 'block';
    }

    this.touchLookZone.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        this.touchStart.x = e.touches[0].clientX;
        this.touchStart.y = e.touches[0].clientY;
      }
    }, { passive: true });

    this.touchLookZone.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0 && this.state === 'PLAYING' && !this.isSettingsOpen) {
        const deltaX = e.touches[0].clientX - this.touchStart.x;
        const deltaY = e.touches[0].clientY - this.touchStart.y;
        this.touchStart.x = e.touches[0].clientX;
        this.touchStart.y = e.touches[0].clientY;
        this.rotateCamera(deltaX * 0.0045, deltaY * 0.0045);
      }
    }, { passive: true });

    const bindDpad = (id, dir) => {
      const el = document.getElementById(id);
      if (!el) return;

      el.style.touchAction = 'none';
      el.style.pointerEvents = 'auto';
      el.style.cursor = 'pointer';
      el.style.userSelect = 'none';
      el.style.webkitUserSelect = 'none';

      const onStart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.moveInput[dir] = true;
        el.classList.add('active');
        if (navigator.vibrate) navigator.vibrate(8);
      };

      const onEnd = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.moveInput[dir] = false;
        el.classList.remove('active');
      };

      el.addEventListener('touchstart', onStart, { passive: false });
      el.addEventListener('touchend', onEnd, { passive: false });
      el.addEventListener('touchcancel', onEnd, { passive: false });
      el.addEventListener('mousedown', onStart);
      el.addEventListener('mouseup', onEnd);
      el.addEventListener('mouseleave', onEnd);
    };

    bindDpad('dpad-up', 'forward');
    bindDpad('dpad-down', 'backward');
    bindDpad('dpad-left', 'left');
    bindDpad('dpad-right', 'right');

    this.bindTapOrClick('btn-mobile-interact', () => {
      this.handleInteraction();
    });

    this.bindTapOrClick('btn-mobile-flashlight', () => {
      this.toggleFlashlight();
    });

    this.bindTapOrClick('btn-begin', () => {
      this.startCinematicOpening();
    });

    this.bindTapOrClick('btn-restart', () => {
      this.resetGame();
      this.state = 'PLAYING';
      this.ui.gameoverOverlay.classList.add('hidden');
    });

    this.bindTapOrClick('btn-play-again', () => {
      this.resetGame();
      this.state = 'PLAYING';
      this.ui.winOverlay.classList.add('hidden');
    });
  }

  /* ==========================================================================
     SETTINGS & CREDITS CONTROLLER
     ========================================================================== */
  setupSettingsEvents() {
    const openBtns = ['btn-settings-start', 'btn-hud-settings', 'btn-gameover-settings', 'btn-win-settings'];
    openBtns.forEach(id => {
      this.bindTapOrClick(id, () => {
        this.openSettingsModal();
      });
    });

    const closeBtns = ['btn-close-settings', 'btn-save-settings'];
    closeBtns.forEach(id => {
      this.bindTapOrClick(id, () => {
        this.closeSettingsModal();
      });
    });

    if (this.ui.toggleGhost) {
      this.ui.toggleGhost.checked = this.ghostAIEnabled;
      this.ui.toggleGhost.addEventListener('change', (e) => {
        this.ghostAIEnabled = e.target.checked;
        if (this.specter.mesh) {
          this.specter.mesh.visible = this.ghostAIEnabled;
          this.specter.light.visible = this.ghostAIEnabled;
        }
        this.showAlertBanner(
          this.ghostAIEnabled
            ? "SPECTER AI: ACTIVE (HORROR MODE)"
            : "SPECTER AI: DISABLED (SAFE ROAM)"
        );
      });
    }

    if (this.ui.toggleSound) {
      this.ui.toggleSound.addEventListener('change', (e) => {
        this.audio.setMuted(!e.target.checked);
        if (e.target.checked) {
          this.audio.init();
        }
      });
    }

    this.setupSettingsTabs();

    if (this.ui.volumeSlider) {
      // UI-only: keep the amber range fill in sync with the slider value.
      this.ui.volumeSlider.style.setProperty('--range-progress', `${this.ui.volumeSlider.value}%`);
      this.ui.volumeSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10);
        this.ui.volumeValue.textContent = `${val}%`;
        this.ui.volumeSlider.style.setProperty('--range-progress', `${val}%`);
        this.audio.setVolume(val / 100);
      });
    }
  }

  /* UI-only tab switching for the settings modal - no gameplay state touched. */
  setupSettingsTabs() {
    const tabBar = document.querySelector('.settings-tabs');
    const tabs = Array.from(document.querySelectorAll('[data-settings-tab]'));
    if (!tabBar || !tabs.length) return;

    const panels = ['panel-audio', 'panel-ai', 'panel-credits'].map(id => document.getElementById(id));

    tabs.forEach((tab, index) => {
      this.bindTapOrClick(tab, () => {
        tabBar.dataset.activeTab = String(index);
        tabs.forEach((t, i) => {
          const isActive = i === index;
          t.classList.toggle('active', isActive);
          t.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
        panels.forEach((panel, i) => {
          if (panel) panel.classList.toggle('hidden', i !== index);
        });
      });
    });
  }

  openSettingsModal() {
    this.isSettingsOpen = true;
    if (document.pointerLockElement === this.canvas) {
      document.exitPointerLock();
    }
    if (this.ui.hudSettings) this.ui.hudSettings.classList.remove('settings-hint');
    this.ui.settingsOverlay.classList.remove('hidden');
  }

  closeSettingsModal() {
    this.isSettingsOpen = false;
    this.ui.settingsOverlay.classList.add('hidden');
  }

  toggleSettingsModal() {
    if (this.isSettingsOpen) {
      this.closeSettingsModal();
    } else {
      this.openSettingsModal();
    }
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  rotateCamera(yawDelta, pitchDelta) {
    this.player.rotation.y -= yawDelta;
    this.player.rotation.x -= pitchDelta;
    this.player.rotation.x = Math.max(-Math.PI / 2.3, Math.min(Math.PI / 2.3, this.player.rotation.x));
    this.camera.rotation.copy(this.player.rotation);
  }

  /* ==========================================================================
     10. CINEMATIC INTRO (14-SECOND 3D CAMERA SEQUENCE)
     ========================================================================== */
  startCinematicOpening() {
    this.ui.startOverlay.classList.add('hidden');
    this.ui.cinematicOverlay.classList.remove('hidden');
    this.state = 'CINEMATIC';
    this.shakeTimer = 0;
    this.clearMoveInput();
    this.audio.init();
    this.audio.resume();

    // Full 3D cinematic replaces the old typewriter story. Player input stays
    // disabled (state = 'CINEMATIC') until the director calls wakeUpSequence().
    this.cinematicDirector.play(() => this.wakeUpSequence());
  }

  clearMoveInput() {
    this.moveInput.forward = false;
    this.moveInput.backward = false;
    this.moveInput.left = false;
    this.moveInput.right = false;
  }

  /* Final hand-off from the cinematic back to first-person gameplay. */
  wakeUpSequence() {
    this.ui.cinematicOverlay.classList.add('hidden');
    this.ui.cinematicOverlay.classList.remove('eyes-closed', 'eyes-opening');
    this.ui.cinematicOverlay.style.backgroundColor = '';

    this.ui.hud.classList.add('hud-visible');
    this.ui.mobileControls.classList.add('mobile-visible');
    this.clearMoveInput();
    this.player.rotation.set(0, 0, 0, 'YXZ');
    this.camera.position.copy(this.player.position);
    this.camera.rotation.copy(this.player.rotation);

    this.triggerScreenShake(0.35, 4);
    this.state = 'PLAYING';
    this.startTime = performance.now();
    if (!('ontouchstart' in window)) {
      this.ui.pointerLockHint.classList.remove('hidden');
    }
    this.showAlertBanner("AWAKENED IN DETENTION: SEARCH THE 4 ROOMS FOR THE 4 KEYS!");
  }

  /* ==========================================================================
     11. GAMEPLAY INTERACTIONS & LOGIC
     ========================================================================== */
  toggleFlashlight() {
    this.isFlashlightOn = !this.isFlashlightOn;
    this.flashlight.visible = this.isFlashlightOn;
    this.playerLight.visible = this.isFlashlightOn;
    this.audio.playFlashlightToggle();
    if (!this.isFlashlightOn) {
      this.showAlertBanner("FLASHLIGHT OFF: HARDER TO SEE, QUIETER TO MOVE");
    }
  }

  handleInteraction() {
    for (let k of this.keyObjects) {
      if (!k.data.collected) {
        const dist = this.player.position.distanceTo(k.group.position);
        if (dist < 2.5) {
          k.data.collected = true;
          k.group.visible = false;
          this.audio.playKeyPickup();
          this.updateHUDKeys();
          this.showAlertBanner(`FOUND: ${k.data.name}!`);
          return;
        }
      }
    }

    if (this.easterEggDeskPos) {
      const distToDesk = this.player.position.distanceTo(this.easterEggDeskPos);
      if (distToDesk < 2.6) {
        this.audio.playKeyPickup();
        this.triggerScreenShake(0.35, 4);
        this.showAlertBanner("SECRET SIGNATURE: Carved into the desk: Ibrahim Anwar - 2026 (ابراهيم أنور)!");
        return;
      }
    }

    if (this.exitGateMesh) {
      const distToGate = this.player.position.distanceTo(this.exitGateMesh.position);
      if (distToGate < 4.5) {
        const count = this.keyData.filter(k => k.collected).length;
        if (count === 4) {
          if (!this.doorsOpened) {
            this.openExitDoors();
          } else {
            this.triggerWinEnding();
          }
        } else {
          this.audio.playDoorRattle();
          this.triggerScreenShake(0.3, 5);
          this.showAlertBanner(`DOORS LOCKED! REQUIRES ALL 4 KEYS (${count}/4 FOUND)`);
        }
        return;
      }
    }

    if (this.daciaDusterPos && this.doorsOpened) {
      const distToCar = this.player.position.distanceTo(this.daciaDusterPos);
      if (distToCar < 5.0) {
        this.triggerWinEnding();
      }
    }
  }

  openExitDoors() {
    this.doorsOpened = true;
    this.audio.playDoorUnlockAndEscape();
    this.triggerScreenShake(1.5, 6);

    if (this.exitGateMesh) {
      const leftDoor = this.exitGateMesh.children[1];
      const rightDoor = this.exitGateMesh.children[2];
      if (leftDoor) leftDoor.rotation.y = -Math.PI / 2;
      if (rightDoor) rightDoor.rotation.y = Math.PI / 2;
    }

    if (this.exitCollider) {
      const idx = this.colliders.indexOf(this.exitCollider);
      if (idx !== -1) {
        this.colliders.splice(idx, 1);
      }
    }

    this.showAlertBanner("GATES UNLOCKED! SPRINT OUTSIDE TO YOUR 2019 DACIA DUSTER!");
  }

  updateHUDKeys() {
    const count = this.keyData.filter(k => k.collected).length;
    this.ui.keyCount.textContent = count;
    this.keyData.forEach((k, idx) => {
      if (k.collected) {
        this.ui.keySlots[idx].classList.add('acquired');
        if (this.gateRuneMeshes && this.gateRuneMeshes[idx]) {
          this.gateRuneMeshes[idx].material.color.setHex(0xffd700);
        }
      } else {
        this.ui.keySlots[idx].classList.remove('acquired');
      }
    });

    if (count === 4) {
      this.ui.objectiveText.textContent = "All 4 keys collected! Run to the Main Gate to escape!";
      this.ui.objectiveText.style.color = "#ffd700";
      this.showAlertBanner("ALL 4 KEYS COLLECTED! RUN TO THE MAIN EXIT!");
    } else {
      this.ui.objectiveText.textContent = `Search the 4 rooms & collect the 4 keys (${count}/4)`;
    }
  }

  showAlertBanner(msg) {
    // UI-only: text and icon live in separate nodes so the icon survives updates.
    if (this.ui.alertText) {
      this.ui.alertText.textContent = msg;
    } else {
      this.ui.alertBanner.textContent = msg;
    }

    if (this.ui.alertIcon) {
      const text = msg.toLowerCase();
      let iconClass = 'fa-solid fa-triangle-exclamation';
      if (text.includes('dacia') || text.includes('duster')) {
        iconClass = 'fa-solid fa-car-side';
      } else if (text.includes('gate') || text.includes('door')) {
        iconClass = text.includes('unlocked') ? 'fa-solid fa-door-open' : 'fa-solid fa-door-closed';
      } else if (text.includes('key') || text.includes('signature')) {
        iconClass = 'fa-solid fa-key';
      } else if (text.includes('specter')) {
        iconClass = 'fa-solid fa-ghost';
      }
      this.ui.alertIcon.className = `${iconClass} alert-icon`;
    }

    this.ui.alertBanner.classList.remove('hidden', 'alert-fade');
    clearTimeout(this.alertTimeout);
    clearTimeout(this.alertFadeTimeout);
    this.alertTimeout = setTimeout(() => {
      this.ui.alertBanner.classList.add('hidden');
    }, 3200);
    // 0.5s fade completes just before the existing 3.2s hide.
    this.alertFadeTimeout = setTimeout(() => {
      this.ui.alertBanner.classList.add('alert-fade');
    }, 2700);
  }

  triggerScreenShake(duration, strength) {
    this.shakeTimer = duration;
    this.shakeStrength = strength;
  }

  /* ==========================================================================
     12. ROBUST PHYSICS & SLIDING COLLISION
     ========================================================================== */
  checkCollisions(newPos) {
    const playerBox = new THREE.Box3();
    const halfR = this.player.radius;
    playerBox.min.set(newPos.x - halfR, 0.3, newPos.z - halfR);
    playerBox.max.set(newPos.x + halfR, 2.3, newPos.z + halfR);

    for (let c of this.colliders) {
      if (c.intersectsBox(playerBox)) {
        return true;
      }
    }
    return false;
  }

  updatePlayer(dt) {
    if (this.isSettingsOpen) return;

    let moveX = 0;
    let moveZ = 0;

    if (this.moveInput.forward) moveZ -= 1;
    if (this.moveInput.backward) moveZ += 1;
    if (this.moveInput.left) moveX -= 1;
    if (this.moveInput.right) moveX += 1;

    this.player.isMoving = (moveX !== 0 || moveZ !== 0);

    if (this.player.isMoving) {
      const moveDir = new THREE.Vector3(moveX, 0, moveZ).normalize();
      moveDir.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.player.rotation.y);

      const stepDist = this.player.speed * dt;

      const testPosX = this.player.position.clone();
      testPosX.x += moveDir.x * stepDist;
      if (!this.checkCollisions(testPosX)) {
        this.player.position.x = testPosX.x;
      }

      const testPosZ = this.player.position.clone();
      testPosZ.z += moveDir.z * stepDist;
      if (!this.checkCollisions(testPosZ)) {
        this.player.position.z = testPosZ.z;
      }

      this.player.stepTimer += dt;
      this.player.headBob += dt * 9;
      if (this.player.stepTimer > 0.42) {
        this.player.stepTimer = 0;
        this.audio.playFootstep();
      }
    } else {
      this.player.stepTimer = 0.3;
      this.player.headBob *= 0.85;
    }

    const bobOffset = Math.sin(this.player.headBob) * 0.055;
    this.camera.position.x = this.player.position.x;
    this.camera.position.y = this.player.position.y + bobOffset;
    this.camera.position.z = this.player.position.z;

    if (this.doorsOpened && this.player.position.z < 0.2) {
      this.triggerWinEnding();
      return;
    }

    // Heartbeat sound using advanced system
    if (this.heartbeat) {
      const bpmInterval = 60 / this.heartbeat.bpm;
      const now = performance.now() / 1000;
      if (now - this.lastHeartbeatTime > bpmInterval) {
        this.lastHeartbeatTime = now;
        const volMultiplier = 1 + this.heartbeat.dangerLevel * 0.3;
        this.audio.playHeartbeat(volMultiplier);
      }
    }

    this.checkInteractionPrompt();
  }

  checkInteractionPrompt() {
    let show = false;
    let label = "";

    for (let k of this.keyObjects) {
      if (!k.data.collected) {
        const dist = this.player.position.distanceTo(k.group.position);
        if (dist < 2.5) {
          show = true;
          label = `Pick up ${k.data.name}`;
          break;
        }
      }
    }

    if (!show && this.easterEggDeskPos) {
      const distToDesk = this.player.position.distanceTo(this.easterEggDeskPos);
      if (distToDesk < 2.6) {
        show = true;
        label = "Inspect Carved Desk [Ibrahim Anwar - 2026]";
      }
    }

    if (!show && this.exitGateMesh) {
      const dist = this.player.position.distanceTo(this.exitGateMesh.position);
      if (dist < 4.5) {
        const count = this.keyData.filter(k => k.collected).length;
        if (count === 4) {
          show = true;
          label = this.doorsOpened ? "Sprint to Dacia Duster 2019!" : "Unlock Main Doors & Escape!";
        } else {
          show = true;
          label = `Inspect Locked Exit (${count}/4 Keys)`;
        }
      }
    }

    if (show) {
      this.ui.promptLabel.textContent = label;
      if (this.ui.promptIcon) {
        // UI-only: swap the FontAwesome glyph to match the interaction type.
        const text = label.toLowerCase();
        let iconClass = 'fa-solid fa-eye'; // inspect
        if (text.includes('dacia') || text.includes('duster')) {
          iconClass = 'fa-solid fa-car-side';
        } else if (text.includes('door') || text.includes('exit')) {
          iconClass = 'fa-solid fa-door-open';
        } else if (text.includes('key') || text.includes('pick up')) {
          iconClass = 'fa-solid fa-key';
        }
        this.ui.promptIcon.className = `${iconClass} prompt-icon`;
      }
      this.ui.interactionPrompt.classList.remove('hidden');
      this.ui.crosshair.classList.add('interactive');
    } else {
      this.ui.interactionPrompt.classList.add('hidden');
      this.ui.crosshair.classList.remove('interactive');
    }
  }

  /* ==========================================================================
     13. 3D SPECTER AI & PROXIMITY EFFECTS WITH ADVANCED HEARTBEAT
     ========================================================================== */
  updateSpecter(dt) {
    if (!this.specter.mesh || this.isSettingsOpen) return;

    if (!this.ghostAIEnabled) {
      this.specter.mesh.visible = false;
      this.specter.light.visible = false;
      this.audio.updateMonsterProximity(0);
      
      // Reset heartbeat UI
      this.ui.pulseDot.classList.remove('danger');
      this.ui.heartBarFill.classList.remove('danger');
      this.ui.heartbeatVignette.classList.remove('pulsing');
      this.ui.heartbeatVignette.style.opacity = "0";
      
      // Reset pulse dot to safe color
      const safeColor = { bg: '#3aff6c', shadow: '0 0 8px #3aff6c' };
      this.ui.pulseDot.style.background = safeColor.bg;
      this.ui.pulseDot.style.boxShadow = safeColor.shadow;
      this.ui.heartBarFill.style.background = safeColor.bg;
      this.ui.bpmDisplay.textContent = '68';
      this.ui.heartBarFill.style.width = '25%';
      
      this.flashlight.intensity = 4.2;
      this.flashlight.color.setHex(0xfffae8);
      this.playerLight.color.setHex(0xfffae8);
      this.flickerIntensity = 0;
      return;
    }

    this.specter.mesh.visible = true;
    this.specter.light.visible = true;

    const specterPos = this.specter.position;
    const playerPos = this.player.position;
    const dist = specterPos.distanceTo(playerPos);

    this.specter.bobTimer += dt * 3;
    this.specter.mesh.position.y = 0.9 + Math.sin(this.specter.bobTimer) * 0.18;

    const rayDir = playerPos.clone().sub(specterPos).normalize();
    const ray = new THREE.Raycaster(specterPos, rayDir, 0.5, 30);
    const intersects = ray.intersectObjects(this.scene.children, true);

    let hasLineOfSight = true;
    if (intersects.length > 0) {
      for (let hit of intersects) {
        if (hit.object !== this.specter.mesh && hit.distance < dist - 0.5) {
          hasLineOfSight = false;
          break;
        }
      }
    }

    const hearingDist = this.player.isMoving ? 14 : 7;

    if (dist < 16 && (hasLineOfSight || dist < hearingDist)) {
      if (!this.specter.isChasing) {
        this.specter.isChasing = true;
        this.entityEncounters++;
      }
    } else if (dist > 24) {
      this.specter.isChasing = false;
    }

    const currentSpeed = this.specter.isChasing ? this.specter.chaseSpeed : this.specter.speed;

    if (this.specter.isChasing) {
      this.specter.targetPos.copy(playerPos);
    } else {
      this.specter.patrolTimer -= dt;
      if (this.specter.patrolTimer <= 0 || specterPos.distanceTo(this.specter.targetPos) < 1.0) {
        this.specter.patrolTimer = 5 + Math.random() * 5;
        let rx, rz;
        do {
          rx = Math.floor(Math.random() * (GRID_COLS - 2)) + 1;
          rz = Math.floor(Math.random() * (GRID_ROWS - 2)) + 1;
        } while (SCHOOL_GRID[rz][rx] === 1);

        this.specter.targetPos.set(rx * CELL_SIZE + CELL_SIZE / 2, 1.7, rz * CELL_SIZE + CELL_SIZE / 2);
      }
    }

    const moveDir = this.specter.targetPos.clone().sub(specterPos).normalize();
    specterPos.x += moveDir.x * currentSpeed * dt;
    specterPos.z += moveDir.z * currentSpeed * dt;
    this.specter.mesh.position.x = specterPos.x;
    this.specter.mesh.position.z = specterPos.z;

    this.specter.mesh.lookAt(playerPos.x, this.specter.mesh.position.y, playerPos.z);

    const maxDangerDist = 18.0;
    const proximityRatio = Math.max(0, Math.min(1, 1 - (dist / maxDangerDist)));
    
    // ===== ADVANCED HEARTBEAT SYSTEM =====
    const bpm = this.heartbeat.update(proximityRatio, this.specter.isChasing);
    const pulseColor = this.heartbeat.getPulseColor();
    const vignetteIntensity = this.heartbeat.getVignetteIntensity();
    const heartBarWidth = this.heartbeat.getHeartBarWidth();
    
    // Update audio proximity
    this.audio.updateMonsterProximity(proximityRatio);
    
    // Update UI
    this.ui.bpmDisplay.textContent = Math.round(bpm);
    this.ui.heartBarFill.style.width = `${heartBarWidth}%`;
    
    // Update pulse dot color based on danger level
    this.ui.pulseDot.style.background = pulseColor.bg;
    this.ui.pulseDot.style.boxShadow = pulseColor.shadow;
    this.ui.heartBarFill.style.background = pulseColor.bg;
    
    // Update heartbeat vignette
    if (proximityRatio > 0.15) {
      this.ui.pulseDot.classList.add('danger');
      this.ui.heartBarFill.classList.add('danger');
      this.ui.heartbeatVignette.classList.add('pulsing');
      this.ui.heartbeatVignette.style.opacity = vignetteIntensity.toString();
      
      // Faster pulsing animation based on BPM
      const pulseSpeed = Math.min(0.4, 0.8 / (bpm / 68));
      this.ui.heartbeatVignette.style.animationDuration = `${pulseSpeed}s`;
    } else {
      this.ui.pulseDot.classList.remove('danger');
      this.ui.heartBarFill.classList.remove('danger');
      this.ui.heartbeatVignette.classList.remove('pulsing');
      this.ui.heartbeatVignette.style.opacity = "0";
    }

    // Flashlight flicker based on proximity
    if (proximityRatio > 0.2) {
      this.flickerIntensity = proximityRatio;
      if (Math.random() < this.flickerIntensity * 0.4) {
        this.flashlight.intensity = 0.5 + Math.random() * 2.0;
      } else {
        this.flashlight.intensity = 4.2;
      }

      const redAmount = Math.min(1.0, proximityRatio * 1.5);
      this.flashlight.color.setRGB(1.0, 0.98 * (1 - redAmount * 0.85), 0.91 * (1 - redAmount * 0.9));
      this.playerLight.color.setRGB(1.0, 0.98 * (1 - redAmount * 0.85), 0.91 * (1 - redAmount * 0.9));
    } else {
      this.flashlight.intensity = 4.2;
      this.flashlight.color.setHex(0xfffae8);
      this.playerLight.color.setHex(0xfffae8);
      this.flickerIntensity = 0;
    }

    if (dist < (this.player.radius + this.specter.radius + 0.35)) {
      this.triggerJumpscare();
    }
  }

  /* ==========================================================================
     14. CINEMATIC ENDINGS: JUMPSCARE & DACIA DUSTER 2019 ESCAPE
     ========================================================================== */
  triggerJumpscare() {
    if (this.state !== 'PLAYING') return;
    this.state = 'JUMPSCARE';

    if (this.isPointerLocked) document.exitPointerLock();

    this.audio.playJumpscare();
    this.triggerScreenShake(1.5, 25);
    this.ui.jumpscareOverlay.classList.remove('hidden');

    setTimeout(() => {
      this.ui.jumpscareOverlay.classList.add('hidden');
      this.triggerGameOver();
    }, 1400);
  }

  triggerGameOver() {
    this.state = 'GAMEOVER';
    const count = this.keyData.filter(k => k.collected).length;
    this.ui.finalKeys.textContent = `${count} / 4`;

    const survivalSeconds = Math.floor((performance.now() - this.startTime) / 1000);
    const mins = String(Math.floor(survivalSeconds / 60)).padStart(2, '0');
    const secs = String(survivalSeconds % 60).padStart(2, '0');
    this.ui.finalSurvivalTime.textContent = `${mins}:${secs}`;

    this.ui.gameoverOverlay.classList.remove('hidden');
  }

  triggerWinEnding() {
    if (this.state !== 'PLAYING') return;
    this.state = 'WIN';

    if (this.isPointerLocked) document.exitPointerLock();

    this.audio.playCarEngineStart();
    this.triggerScreenShake(2.5, 10);

    const survivalSeconds = Math.floor((performance.now() - this.startTime) / 1000);
    const mins = String(Math.floor(survivalSeconds / 60)).padStart(2, '0');
    const secs = String(survivalSeconds % 60).padStart(2, '0');
    this.ui.winSurvivalTime.textContent = `${mins}:${secs}`;

    this.ui.winOverlay.classList.remove('hidden');
  }

  resetGame() {
    this.player.position.set(2 * CELL_SIZE + CELL_SIZE / 2, 1.7, 13 * CELL_SIZE + CELL_SIZE / 2);
    this.player.rotation.set(0, 0, 0, 'YXZ');
    this.camera.position.copy(this.player.position);
    this.camera.rotation.copy(this.player.rotation);

    this.moveInput.forward = false;
    this.moveInput.backward = false;
    this.moveInput.left = false;
    this.moveInput.right = false;

    this.isFlashlightOn = true;
    this.flashlight.visible = true;
    this.playerLight.visible = true;

    this.keyData.forEach(k => k.collected = false);
    this.keyObjects.forEach(ko => ko.group.visible = true);
    this.updateHUDKeys();

    this.doorsOpened = false;
    if (this.exitGateMesh) {
      const leftDoor = this.exitGateMesh.children[1];
      const rightDoor = this.exitGateMesh.children[2];
      if (leftDoor) leftDoor.rotation.y = 0;
      if (rightDoor) rightDoor.rotation.y = 0;
    }

    if (this.exitCollider && !this.colliders.includes(this.exitCollider)) {
      this.colliders.push(this.exitCollider);
    }

    this.specter.position.set(11 * CELL_SIZE, 1.7, 4 * CELL_SIZE);
    this.specter.targetPos.copy(this.specter.position);
    this.specter.isChasing = false;
    this.specter.patrolTimer = 0;
    this.entityEncounters = 0;

    // Reset heartbeat
    this.heartbeat = new HeartbeatSystem();
    this.audio.updateMonsterProximity(0);
    this.ui.heartbeatVignette.classList.remove('pulsing');
    this.ui.heartbeatVignette.style.opacity = "0";
    
    // Reset pulse dot
    this.ui.pulseDot.style.background = '#3aff6c';
    this.ui.pulseDot.style.boxShadow = '0 0 8px #3aff6c';
    this.ui.heartBarFill.style.background = '#3aff6c';
    this.ui.bpmDisplay.textContent = '68';
    this.ui.heartBarFill.style.width = '25%';

    this.startTime = performance.now();
    this.showAlertBanner("DETENTION GATES LOCKED - FIND ALL 4 KEYS TO ESCAPE");
  }

  /* ==========================================================================
     15. MAIN ANIMATION & RENDER LOOP
     ========================================================================== */
  renderLoop(currentTime) {
    const dt = Math.min((currentTime - this.lastFrameTime) / 1000, 0.1);
    this.lastFrameTime = currentTime;

    const time = currentTime * 0.002;
    this.keyObjects.forEach((ko) => {
      if (!ko.data.collected) {
        ko.group.rotation.y = time * 1.5;
        ko.group.position.y = 0.95 + Math.sin(time * 3 + ko.data.id) * 0.12;
      }
    });

    if (this.state === 'PLAYING') {
      this.updatePlayer(dt);
      this.updateSpecter(dt);
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      const sx = (Math.random() - 0.5) * this.shakeStrength * 0.03;
      const sy = (Math.random() - 0.5) * this.shakeStrength * 0.03;
      this.camera.position.x += sx;
      this.camera.position.y += sy;
    }

    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.renderLoop.bind(this));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.gameInstance = new MidnightDetention3D();
});
