
export class SoundManager {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;
  private musicEnabled: boolean = true;
  private masterGain: GainNode | null = null;

  init() {
    try {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);
        
        const saved = localStorage.getItem('blocks-blast-audio-settings');
        if (saved) {
          const settings = JSON.parse(saved);
          this.enabled = settings.sound ?? true;
          this.musicEnabled = settings.music ?? true;
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch (e) {
      console.error("AudioContext error", e);
    }
  }

  updateSettings(sound: boolean, music: boolean) {
    this.enabled = sound;
    this.musicEnabled = music;
    localStorage.setItem('blocks-blast-audio-settings', JSON.stringify({ sound, music }));
  }

  private createChannel(gainValue: number = 0.1) {
    if (!this.ctx || !this.masterGain) return null;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainValue, this.ctx.currentTime);
    gain.connect(this.masterGain);
    return gain;
  }

  private ensureRunning() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playStudioChime() {
    if (!this.enabled || !this.ctx) return;
    this.ensureRunning();
    const osc = this.ctx.createOscillator();
    const gain = this.createChannel(0.08);
    if (!gain) return;
    osc.frequency.setValueAtTime(440, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1);
    osc.connect(gain);
    osc.start();
    osc.stop(this.ctx.currentTime + 1);
  }

  playIconBell() {
    if (!this.enabled || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.createChannel(0.08);
    if (!gain) return;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
    osc.connect(gain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.5);
  }

  playLogoSparkle() {
    if (!this.enabled || !this.ctx) return;
    const freqs = [1200, 1500, 1800];
    freqs.forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.createChannel(0.03);
      if (!gain) return;
      osc.frequency.setValueAtTime(f, this.ctx!.currentTime + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + i * 0.1 + 0.3);
      osc.connect(gain);
      osc.start(this.ctx!.currentTime + i * 0.1);
      osc.stop(this.ctx!.currentTime + i * 0.1 + 0.3);
    });
  }

  playClick() {
    if (!this.enabled || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.createChannel(0.12);
    if (!gain) return;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
    osc.connect(gain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  playClear() {
    if (!this.enabled || !this.ctx) return;
    this.ensureRunning();
    const osc = this.ctx.createOscillator();
    const gain = this.createChannel(0.08);
    if (!gain) return;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4);
    osc.connect(gain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.4);
  }

  playGameStartFanfare() {
    if (!this.musicEnabled || !this.ctx) return;
    this.ensureRunning();
    const duration = 4.0;
    const notes = [196.00, 246.94, 293.66, 392.00]; // G3, B3, D4, G4
    const fanfareGain = this.createChannel(0.04);
    if (!fanfareGain) return;
    notes.forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, this.ctx!.currentTime);
      const subGain = this.ctx!.createGain();
      subGain.gain.setValueAtTime(0, this.ctx!.currentTime);
      subGain.gain.linearRampToValueAtTime(0.2, this.ctx!.currentTime + 0.5);
      subGain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + duration);
      osc.connect(subGain);
      subGain.connect(fanfareGain);
      osc.start();
      osc.stop(this.ctx!.currentTime + duration);
    });
  }

  startAmbientBGM() {
    // Background music fully removed
  }

  stopAmbientBGM() {
    // Background music fully removed
  }
}

export const soundManager = new SoundManager();
