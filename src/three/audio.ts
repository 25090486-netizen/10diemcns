import { assetUrl } from '../utils/assetUrl';

const BG_TRACK_PATH =
  '/assets/aistudio/viacheslavstarostin-funny-cartoon-634403_e999a346.mp3';
const TARGET_VOLUME = 0.42;

export class AmbientAudioEngine {
  private bgAudio: HTMLAudioElement | null = null;
  private fadeTimer: number | null = null;
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private enabled = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public toggle(): boolean {
    if (!this.enabled) {
      this.start();
    } else {
      this.stop();
    }
    return this.enabled;
  }

  private ensureAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
    }
    if (!this.bgAudio) {
      const audio = new Audio(assetUrl(BG_TRACK_PATH));
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      this.bgAudio = audio;
    }
    return this.bgAudio;
  }

  private clearFade(): void {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private fadeVolume(target: number, onDone?: () => void): void {
    const audio = this.bgAudio;
    if (!audio) {
      onDone?.();
      return;
    }
    this.clearFade();
    const startVol = audio.volume;
    const steps = 12;
    let step = 0;
    this.fadeTimer = window.setInterval(() => {
      step += 1;
      const t = step / steps;
      audio.volume = Math.max(
        0,
        Math.min(1, startVol + (target - startVol) * t),
      );
      if (step >= steps) {
        this.clearFade();
        audio.volume = Math.max(0, Math.min(1, target));
        onDone?.();
      }
    }, 28);
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.2;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public start(): void {
    const audio = this.ensureAudioElement();
    this.enabled = true;
    if (!audio) return;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore autoplay rejection; user can click Sound On again
        this.enabled = false;
      });
    }
    this.fadeVolume(TARGET_VOLUME);
  }

  public stop(): void {
    this.enabled = false;
    const audio = this.bgAudio;
    if (!audio) return;
    this.fadeVolume(0, () => {
      if (!this.enabled) {
        audio.pause();
      }
    });
  }

  public playChime(pitchMultiplier = 1): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const freqs = [523.25, 659.25, 783.99];
    freqs.forEach((base, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * pitchMultiplier, now + i * 0.07);
      gain.gain.setValueAtTime(0.0001, now + i * 0.07);
      gain.gain.linearRampToValueAtTime(0.032 / (i + 1), now + i * 0.07 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 1.1);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 1.15);
    });
  }

  public dispose(): void {
    this.enabled = false;
    this.clearFade();
    if (this.bgAudio) {
      this.bgAudio.pause();
      this.bgAudio.src = '';
      this.bgAudio = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}
