/**
 * Lightweight atmospheric background music synthesizer (Web Audio API)
 * Inspired by subtle Cirebon pelog pentatonic tones — 100% royalty-free and offline-ready.
 */

class AmbientSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private chimeTimer: number | null = null;
  private isPlaying = false;
  private isMuted = false;

  // Pelog-inspired pentatonic frequencies (Hz)
  private readonly scale = [220.0, 246.94, 293.66, 329.63, 392.0, 440.0, 493.88];

  public start() {
    if (this.isPlaying || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(this.isMuted ? 0.0001 : 0.08, this.ctx.currentTime + 1.2);
    master.connect(this.ctx.destination);
    this.masterGain = master;

    // Warm low coastal pad drone
    const drone = this.ctx.createOscillator();
    const droneFilter = this.ctx.createBiquadFilter();
    const droneGain = this.ctx.createGain();
    drone.type = 'sine';
    drone.frequency.setValueAtTime(110, this.ctx.currentTime);
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(280, this.ctx.currentTime);
    droneGain.gain.setValueAtTime(0.32, this.ctx.currentTime);
    drone.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(master);
    drone.start();
    this.droneOsc = drone;

    this.isPlaying = true;
    this.playSoftChime();
    this.chimeTimer = window.setInterval(() => {
      if (this.isPlaying && !this.isMuted) {
        this.playSoftChime();
      }
    }, 3400);
  }

  private playSoftChime() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const freq = this.scale[Math.floor(Math.random() * this.scale.length)];

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 2.9);
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(muted ? 0.0001 : 0.08, now + 0.25);
    }
  }

  public stop() {
    this.isPlaying = false;
    if (this.chimeTimer !== null) {
      window.clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
    if (this.droneOsc) {
      try {
        this.droneOsc.stop();
        this.droneOsc.disconnect();
      } catch {
        // Ignore already-stopped oscillator
      }
      this.droneOsc = null;
    }
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // Ignore disconnect error
      }
      this.masterGain = null;
    }
  }
}

export const ambientSoundscape = new AmbientSoundscape();

export function pickIndonesianVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang.toLowerCase() === 'id-id') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('id')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('ms')) ||
    null
  );
}

export function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
