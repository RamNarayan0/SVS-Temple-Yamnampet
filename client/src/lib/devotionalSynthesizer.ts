/**
 * Devotional Audio Synthesizer (Web Audio API)
 * Generates peaceful, sacred Om Namo Venkatesaya melody, temple bell chimes, and tanpura drone.
 * 100% offline, zero CORS issues, instant playback in any modern browser.
 */

class DevotionalAudioEngine {
  private ctx: AudioContext | null = null;
  private isRunning: boolean = false;
  private masterGain: GainNode | null = null;
  private intervalId: any = null;
  private droneOscs: OscillatorNode[] = [];
  private volume: number = 0.65;

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.masterGain && this.ctx) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  /**
   * Strike a realistic resonant temple brass bell
   */
  public strikeTempleBell(freq: number = 432, duration: number = 4.0) {
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const partials = [
      { ratio: 1.0, gain: 0.8, decay: duration },
      { ratio: 2.0, gain: 0.4, decay: duration * 0.75 },
      { ratio: 3.01, gain: 0.25, decay: duration * 0.6 },
      { ratio: 4.17, gain: 0.15, decay: duration * 0.4 },
      { ratio: 5.43, gain: 0.1, decay: duration * 0.3 },
    ];

    partials.forEach(({ ratio, gain, decay }) => {
      const osc = this.ctx!.createOscillator();
      const gainNode = this.ctx!.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratio, now);

      gainNode.gain.setValueAtTime(gain * 0.35, now);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc.connect(gainNode);
      gainNode.connect(this.masterGain!);

      osc.start(now);
      osc.stop(now + decay);
    });
  }

  /**
   * Play soothing sacred flute / instrumental note
   */
  public playMelodicNote(freq: number, startTime: number, duration: number = 1.2, isVocal: boolean = true) {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const subOsc = this.ctx.createOscillator();
    const vibrato = this.ctx.createOscillator();
    const vibratoGain = this.ctx.createGain();
    const gainNode = this.ctx.createGain();

    // Gentle spiritual vibrato (5Hz)
    vibrato.frequency.setValueAtTime(5.1, startTime);
    vibratoGain.gain.setValueAtTime(3.5, startTime);
    vibrato.connect(osc.frequency);
    vibrato.start(startTime);

    osc.type = isVocal ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    // Warm sub-harmonic for devotional depth
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(freq / 2, startTime);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.04, startTime);
    subOsc.connect(subGain);
    subGain.connect(this.masterGain);

    gainNode.gain.setValueAtTime(0.001, startTime);
    gainNode.gain.linearRampToValueAtTime(0.24, startTime + 0.2);
    gainNode.gain.setValueAtTime(0.22, startTime + duration - 0.25);
    gainNode.gain.linearRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gainNode);
    gainNode.connect(this.masterGain);

    osc.start(startTime);
    subOsc.start(startTime);
    osc.stop(startTime + duration);
    subOsc.stop(startTime + duration);
    vibrato.stop(startTime + duration);
  }

  /**
   * Play the complete "OM NAMO VENKATESAYA" sacred mantra phrase
   */
  public playOmNamoVenkatesayaPhrase() {
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    // Sacred notes in C# (Sa=272.2Hz, Re=306Hz, Ga=343Hz, Ma=363Hz, Pa=408Hz, Dha=458Hz, High Sa=544.4Hz)
    const Sa = 272.2;
    const Re = 306.0;
    const Ga = 343.0;
    const Pa = 408.0;
    const Dha = 458.0;
    const HighSa = 544.4;

    // "OM" (Sa)
    this.playMelodicNote(Sa, now, 1.6);
    this.strikeTempleBell(544.4, 4.0);

    // "NA" (Re) - "MO" (Ga)
    this.playMelodicNote(Re, now + 1.8, 0.9);
    this.playMelodicNote(Ga, now + 2.7, 1.2);

    // "VEN" (Pa) - "KA" (Dha) - "TE" (Pa) - "SA" (Ga) - "YA" (Sa)
    this.playMelodicNote(Pa, now + 4.1, 1.1);
    this.playMelodicNote(Dha, now + 5.2, 1.2);
    this.playMelodicNote(Pa, now + 6.5, 1.0);
    this.playMelodicNote(Ga, now + 7.6, 0.9);
    this.playMelodicNote(Re, now + 8.5, 0.8);
    this.playMelodicNote(Sa, now + 9.4, 2.2);

    // Concluding deep brass bell chime
    setTimeout(() => {
      if (this.isRunning) {
        this.strikeTempleBell(432, 5.0);
      }
    }, 9500);
  }

  /**
   * Start Meditative Tanpura Drone in Sa-Pa (136.1Hz Om tone & 204.1Hz Pa)
   */
  private startTanpuraDrone() {
    if (!this.ctx || !this.masterGain) return;
    this.stopDrone();

    const frequencies = [136.1, 204.15, 272.2, 408.3]; // Sacred C# Om tone octave harmonics
    const now = this.ctx.currentTime;

    frequencies.forEach((f, idx) => {
      const osc = this.ctx!.createOscillator();
      const gainNode = this.ctx!.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);

      gainNode.gain.setValueAtTime(0.0001, now);
      gainNode.gain.linearRampToValueAtTime(0.07 / (idx + 1), now + 2);

      osc.connect(gainNode);
      gainNode.connect(this.masterGain!);
      osc.start(now);

      this.droneOscs.push(osc);
    });
  }

  private stopDrone() {
    this.droneOscs.forEach(osc => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {}
    });
    this.droneOscs = [];
  }

  /**
   * Start Soundscape Mode
   * mode: 'om-namo-venkatesaya' | 'bells' | 'flute' | 'veena'
   */
  public start(mode: 'om-namo-venkatesaya' | 'bells' | 'flute' | 'veena' = 'om-namo-venkatesaya') {
    this.initContext();
    this.stop();
    this.isRunning = true;
    this.startTanpuraDrone();

    if (mode === 'om-namo-venkatesaya') {
      // Play sacred Om Namo Venkatesaya Mahamantram immediately
      this.playOmNamoVenkatesayaPhrase();

      // Loop the sacred phrase every 12 seconds
      this.intervalId = setInterval(() => {
        if (!this.isRunning) return;
        this.playOmNamoVenkatesayaPhrase();
      }, 12500);

    } else if (mode === 'bells') {
      const bellPitches = [432, 540, 648, 864, 432];
      let bellIdx = 0;
      this.strikeTempleBell(bellPitches[0], 5.0);

      this.intervalId = setInterval(() => {
        if (!this.isRunning) return;
        bellIdx = (bellIdx + 1) % bellPitches.length;
        this.strikeTempleBell(bellPitches[bellIdx], 4.5 + Math.random() * 2);
      }, 3500);

    } else if (mode === 'flute') {
      const ragaScale = [272.2, 306.0, 343.0, 408.0, 458.0, 544.4];
      let noteIdx = 0;
      this.playMelodicNote(ragaScale[0], this.ctx!.currentTime, 3.0, false);

      this.intervalId = setInterval(() => {
        if (!this.isRunning) return;
        noteIdx = (noteIdx + 1) % ragaScale.length;
        this.playMelodicNote(ragaScale[noteIdx], this.ctx!.currentTime, 2.8 + Math.random() * 1.5, false);
      }, 3200);

    } else if (mode === 'veena') {
      const veenaNotes = [217.7, 272.2, 326.6, 435.5, 326.6];
      let veenaIdx = 0;
      this.strikeTempleBell(veenaNotes[0] * 1.5, 3.5);

      this.intervalId = setInterval(() => {
        if (!this.isRunning) return;
        veenaIdx = (veenaIdx + 1) % veenaNotes.length;
        this.strikeTempleBell(veenaNotes[veenaIdx] * 1.5, 3.0);
      }, 2800);
    }
  }

  public stop() {
    this.isRunning = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.stopDrone();
  }

  public getIsRunning() {
    return this.isRunning;
  }
}

export const devotionalAudio = new DevotionalAudioEngine();
