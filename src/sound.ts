export class Soundscape {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private active = false;
  private startedAmbient = false;
  private last = -1;

  async enable() {
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        this.ctx = new AudioContext();
        this.startedAmbient = false;
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.18;
        this.master.connect(this.ctx.destination);
      }
      await this.ctx.resume();
      this.active = this.ctx.state === 'running';
      if (this.active && !this.startedAmbient) this.startAmbient();
      return this.active;
    } catch {
      return false;
    }
  }

  mute() {
    this.active = false;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
  }

  unmute() {
    this.active = true;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(0.18, this.ctx.currentTime, 0.08);
  }

  private startAmbient() {
    const c = this.ctx;
    const m = this.master;
    if (!c || !m) return;
    this.ambientGain = c.createGain();
    this.ambientGain.gain.value = 0.08;
    this.ambientGain.connect(m);

    const drone = c.createOscillator();
    drone.type = 'sine';
    drone.frequency.value = 55;
    const droneGain = c.createGain();
    droneGain.gain.value = 0.12;

    const shimmer = c.createOscillator();
    shimmer.type = 'triangle';
    shimmer.frequency.value = 220;
    const shimmerGain = c.createGain();
    shimmerGain.gain.value = 0.025;

    const lfo = c.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.09;
    const lfoGain = c.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain);
    lfoGain.connect(shimmerGain.gain);

    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 850;

    drone.connect(droneGain).connect(filter);
    shimmer.connect(shimmerGain).connect(filter);
    filter.connect(this.ambientGain);

    drone.start();
    shimmer.start();
    lfo.start();
    this.startedAmbient = true;
  }

  play(kind: 'click' | 'nav' | 'theme' | 'on' | 'success' = 'click') {
    const c = this.ctx, m = this.master;
    if (!this.active || !c || !m || c.state !== 'running') return;
    const t = c.currentTime;
    if (t - this.last < 0.05) return;
    this.last = t;
    const notes =
      kind === 'theme' ? [220, 330, 494, 660] :
      kind === 'on' ? [196, 294, 392, 523] :
      kind === 'nav' ? [260, 390] :
      kind === 'success' ? [330, 494, 740] :
      [480, 720];

    notes.forEach((f, i) => {
      const start = t + i * (kind === 'click' ? 0.014 : 0.045);
      const dur = kind === 'click' ? 0.1 : 0.22;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = i === 0 ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(f, start);
      o.frequency.exponentialRampToValueAtTime(f * 0.86, start + dur);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.09 / (i + 1), start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      o.connect(g).connect(m);
      o.start(start);
      o.stop(start + dur + 0.02);
      o.onended = () => {
        o.disconnect();
        g.disconnect();
      };
    });
  }
}
