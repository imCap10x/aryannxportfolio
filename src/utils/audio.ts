/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Cyberpunk Audio Engine utilizing the Web Audio API & Web Speech API
// Zero external asset files needed, fully offline-capable, and ultra-high-performance.

class CyberpunkAudioEngine {
  private ctx: AudioContext | null = null;
  private musicVolumeNode: GainNode | null = null;
  private sfxVolumeNode: GainNode | null = null;
  private masterVolumeNode: GainNode | null = null;

  // Music generators (ambient drone)
  private droneOscillators: OscillatorNode[] = [];
  private droneGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private lfoNode: OscillatorNode | null = null;
  private isMusicPlaying: boolean = false;

  constructor() {
    // Lazy initialize to bypass browser auto-play policy
  }

  /**
   * Initializes the AudioContext upon first user interaction
   */
  public init() {
    if (this.ctx) return;

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Master Chain
      this.masterVolumeNode = this.ctx.createGain();
      this.masterVolumeNode.gain.setValueAtTime(0.8, this.ctx.currentTime);
      this.masterVolumeNode.connect(this.ctx.destination);

      // Music Channel
      this.musicVolumeNode = this.ctx.createGain();
      this.musicVolumeNode.gain.setValueAtTime(0.5, this.ctx.currentTime);
      this.musicVolumeNode.connect(this.masterVolumeNode);

      // SFX Channel
      this.sfxVolumeNode = this.ctx.createGain();
      this.sfxVolumeNode.gain.setValueAtTime(0.6, this.ctx.currentTime);
      this.sfxVolumeNode.connect(this.masterVolumeNode);

      this.setupAmbientDrone();
    } catch (e) {
      console.warn('Web Audio API not fully supported or blocked by sandbox', e);
    }
  }

  /**
   * Resumes AudioContext if suspended
   */
  private resumeContext() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  /**
   * Generates a persistent, lush sci-fi ambient synth drone using Web Audio API
   */
  private setupAmbientDrone() {
    if (!this.ctx || !this.musicVolumeNode) return;

    // Create filter to make drone smooth and warm
    this.filterNode = this.ctx.createBiquadFilter();
    this.filterNode.type = 'lowpass';
    this.filterNode.Q.setValueAtTime(3.0, this.ctx.currentTime);
    this.filterNode.frequency.setValueAtTime(180, this.ctx.currentTime);

    // Create delay line for incredible spaciousness and depth
    const delay = this.ctx.createDelay(1.5);
    delay.delayTime.setValueAtTime(0.6, this.ctx.currentTime);
    const feedback = this.ctx.createGain();
    feedback.gain.setValueAtTime(0.45, this.ctx.currentTime);

    // Cross-connect delay and feedback
    delay.connect(feedback);
    feedback.connect(delay);

    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.setValueAtTime(0, this.ctx.currentTime); // Start silent

    // Drone chord frequencies: C2 (65.41Hz), G2 (98.00Hz), Bb2 (116.54Hz), Eb3 (155.56Hz)
    const frequencies = [65.41, 98.00, 116.54, 155.56];
    const waveTypes: OscillatorType[] = ['sawtooth', 'triangle', 'sawtooth', 'triangle'];

    frequencies.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      osc.type = waveTypes[idx];
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime);
      
      // Detune slightly for lush chorus effect
      osc.detune.setValueAtTime((idx - 1.5) * 6, this.ctx!.currentTime);

      const oscGain = this.ctx!.createGain();
      oscGain.gain.setValueAtTime(0.18, this.ctx!.currentTime);

      osc.connect(oscGain);
      oscGain.connect(this.filterNode!);
      
      osc.start();
      this.droneOscillators.push(osc);
    });

    // Create an LFO to modulate filter frequency, making the sound "breathe" slowly
    this.lfoNode = this.ctx.createOscillator();
    this.lfoNode.type = 'sine';
    this.lfoNode.frequency.setValueAtTime(0.08, this.ctx.currentTime); // Evolving 12-second wave

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(95, this.ctx.currentTime); // Sweep depth

    this.lfoNode.connect(lfoGain);
    lfoGain.connect(this.filterNode.frequency);
    
    this.lfoNode.start();

    // Connect audio paths
    this.filterNode.connect(this.droneGain);
    this.filterNode.connect(delay); // Send some signal to the delay line
    delay.connect(this.droneGain);

    this.droneGain.connect(this.musicVolumeNode);

    // Space-beep scheduler for a slow, geeky outer space atmosphere
    setInterval(() => {
      if (!this.isMusicPlaying || !this.ctx || this.ctx.state === 'suspended') return;
      try {
        const time = this.ctx.currentTime;
        const beepOsc = this.ctx.createOscillator();
        const beepGain = this.ctx.createGain();
        const spaceDelay = this.ctx.createDelay(1.0);
        const feedback = this.ctx.createGain();

        // Slow, geek high-tech frequencies: Eb5, G5, Bb5, C6
        const spaceFreqs = [622.25, 783.99, 932.33, 1046.50];
        const randomFreq = spaceFreqs[Math.floor(Math.random() * spaceFreqs.length)];
        
        beepOsc.type = 'sine';
        beepOsc.frequency.setValueAtTime(randomFreq, time);
        
        beepGain.gain.setValueAtTime(0, time);
        beepGain.gain.linearRampToValueAtTime(0.04, time + 0.1); // soft rise
        beepGain.gain.exponentialRampToValueAtTime(0.0001, time + 2.5); // long decay

        // Echo/Delay line
        spaceDelay.delayTime.setValueAtTime(0.4, time);
        feedback.gain.setValueAtTime(0.6, time); // highly reflective echo

        beepOsc.connect(beepGain);
        beepGain.connect(spaceDelay);
        spaceDelay.connect(feedback);
        feedback.connect(spaceDelay);

        // Connect back to master music node
        beepGain.connect(this.musicVolumeNode!);
        spaceDelay.connect(this.musicVolumeNode!);

        beepOsc.start(time);
        beepOsc.stop(time + 3.0);
      } catch (err) {
        // ignore synthesis interruption
      }
    }, 6000); // every 6 seconds, play a space echo blip
  }

  /**
   * Plays or pauses the synthesized cyberpunk ambient music track
   */
  public toggleMusic(forceState?: boolean): boolean {
    this.resumeContext();
    if (!this.ctx || !this.droneGain) return false;

    const shouldPlay = forceState !== undefined ? forceState : !this.isMusicPlaying;

    if (shouldPlay) {
      // Fade in smoothly over 2.5 seconds to avoid sudden clicks
      this.droneGain.gain.setValueAtTime(this.droneGain.gain.value, this.ctx.currentTime);
      this.droneGain.gain.linearRampToValueAtTime(0.85, this.ctx.currentTime + 2.5);
      this.isMusicPlaying = true;
    } else {
      // Fade out smoothly over 1.5 seconds
      this.droneGain.gain.setValueAtTime(this.droneGain.gain.value, this.ctx.currentTime);
      this.droneGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1.5);
      this.isMusicPlaying = false;
    }

    return this.isMusicPlaying;
  }

  /**
   * Sets music channel volume (0.0 to 1.0)
   */
  public setMusicVolume(value: number) {
    this.resumeContext();
    if (this.musicVolumeNode && this.ctx) {
      this.musicVolumeNode.gain.setValueAtTime(value, this.ctx.currentTime);
    }
  }

  /**
   * Sets master system volume (0.0 to 1.0)
   */
  public setMasterVolume(value: number) {
    this.resumeContext();
    if (this.masterVolumeNode && this.ctx) {
      this.masterVolumeNode.gain.setValueAtTime(value, this.ctx.currentTime);
    }
  }

  /**
   * Gets current state of music playing
   */
  public isAmbientPlaying(): boolean {
    return this.isMusicPlaying;
  }

  /* --- SOUND EFFECTS GENERATORS --- */

  /**
   * SFX: System bootup sound (Cyberpunk sweep + high alert blip)
   */
  public playBoot() {
    this.resumeContext();
    if (!this.ctx || !this.sfxVolumeNode) return;

    const now = this.ctx.currentTime;
    
    // Low frequency sweep
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(80, now);
    osc1.frequency.exponentialRampToValueAtTime(320, now + 0.6);
    
    gain1.gain.setValueAtTime(0.01, now);
    gain1.gain.linearRampToValueAtTime(0.25, now + 0.15);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, now);
    filter.frequency.exponentialRampToValueAtTime(1000, now + 0.5);

    osc1.connect(gain1);
    gain1.connect(filter);
    filter.connect(this.sfxVolumeNode);
    
    // High tech beep blips
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880, now + 0.15);
    osc2.frequency.setValueAtTime(1320, now + 0.25);
    
    gain2.gain.setValueAtTime(0.001, now);
    gain2.gain.setValueAtTime(0.18, now + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    osc2.connect(gain2);
    gain2.connect(this.sfxVolumeNode);

    osc1.start(now);
    osc1.stop(now + 0.6);

    osc2.start(now);
    osc2.stop(now + 0.6);
  }

  /**
   * SFX: Minimal tactical click/interface feedback
   */
  public playClick() {
    this.resumeContext();
    if (!this.ctx || !this.sfxVolumeNode) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.08);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxVolumeNode);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  /**
   * SFX: Success/Permission Granted Chime
   */
  public playSuccess() {
    this.resumeContext();
    if (!this.ctx || !this.sfxVolumeNode) return;

    const now = this.ctx.currentTime;
    const delayStep = 0.08;

    // Arpeggiated high tech triad: C5 (523.25Hz), E5 (659.25Hz), G5 (783.99Hz), C6 (1046.50Hz)
    const notes = [523.25, 659.25, 783.99, 1046.50];

    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * delayStep);

      // Add small vibrato
      osc.detune.setValueAtTime(0, now + idx * delayStep);
      osc.detune.linearRampToValueAtTime(12, now + idx * delayStep + 0.2);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.setValueAtTime(0.16, now + idx * delayStep);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * delayStep + 0.45);

      osc.connect(gain);
      gain.connect(this.sfxVolumeNode!);

      osc.start(now + idx * delayStep);
      osc.stop(now + idx * delayStep + 0.5);
    });
  }

  /**
   * SFX: Warning/Denied Alarm buzzer
   */
  public playError() {
    this.resumeContext();
    if (!this.ctx || !this.sfxVolumeNode) return;

    const now = this.ctx.currentTime;

    // First low alarm buzz
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(130.81, now); // C3
    osc1.frequency.linearRampToValueAtTime(98.00, now + 0.35); // down to G2

    // Detuned sawtooth to make a wide warning buzz
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(133.00, now);
    osc2.frequency.linearRampToValueAtTime(100.00, now + 0.35);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.setValueAtTime(0.3, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, now);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxVolumeNode);

    osc1.start(now);
    osc1.stop(now + 0.35);
    osc2.start(now);
    osc2.stop(now + 0.35);

    // High pitch alarm alert following immediately
    const oscAlert = this.ctx.createOscillator();
    const gainAlert = this.ctx.createGain();
    oscAlert.type = 'sine';
    oscAlert.frequency.setValueAtTime(1500, now);
    oscAlert.frequency.setValueAtTime(1200, now + 0.1);

    gainAlert.gain.setValueAtTime(0.18, now);
    gainAlert.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    oscAlert.connect(gainAlert);
    gainAlert.connect(this.sfxVolumeNode);

    oscAlert.start(now);
    oscAlert.stop(now + 0.25);
  }

  /* --- TEXT TO SPEECH (SYNTHETIC VOICE CHIME) --- */

  /**
   * Web Speech Synthesis Voice Announcement (Futuristic computerized voice helper)
   */
  public speak(text: string) {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported in this environment.');
      return;
    }

    try {
      // Cancel any ongoing speaking queues to play the current trigger immediately
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Look for a robotic, high tech, or English language voice
      const voices = window.speechSynthesis.getVoices();
      const targetVoice = voices.find(v => v.lang.includes('en-US') || v.lang.includes('en-GB'));
      if (targetVoice) {
        utterance.voice = targetVoice;
      }

      // Configure a slightly high pitch and crisp cadence to make it sound cybernetic
      utterance.pitch = 1.05; // Cybernetic pitch
      utterance.rate = 1.05;  // Responsive speed pace
      utterance.volume = 0.85;

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis blocked by user-interaction rule or frame context', e);
    }
  }
}

// Single instance exports to preserve audio routing states
export const audio = new CyberpunkAudioEngine();
