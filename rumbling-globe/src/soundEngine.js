// Hybrid Audio Engine: Plays real MP3 clips from /audio/ with Web Audio synth fallback
class RumblingSoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.speechAudio = null;
    this.footstepsAudio = null;
    this.fallbackTimer = null;
    this.speechEndedCallback = null;
    this.isSpeechLocked = false;
  }

  initAudioElements() {
    if (!this.speechAudio) {
      this.speechAudio = new Audio('/audio/eren-speech.mp3');
      this.speechAudio.preload = 'auto';
    }
    if (!this.footstepsAudio) {
      this.footstepsAudio = new Audio('/audio/footsteps.mp3');
      this.footstepsAudio.loop = true;
      this.footstepsAudio.preload = 'auto';
    }
  }

  initWebAudio() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(mute) {
    this.muted = mute;
    if (this.speechAudio) this.speechAudio.muted = mute;
    if (this.footstepsAudio) this.footstepsAudio.muted = mute;
  }

  // Play Eren's full 1:06 speech, then trigger onComplete() when finished
  playErenSpeech(onComplete) {
    this.stopAll();
    this.isSpeechLocked = true;
    this.initAudioElements();
    this.speechEndedCallback = onComplete;

    this.speechAudio.currentTime = 0;
    this.speechAudio.muted = this.muted;
    this.speechAudio.volume = 0.95;

    this.speechAudio.onended = () => {
      this.isSpeechLocked = false;
      if (this.speechEndedCallback) {
        const cb = this.speechEndedCallback;
        this.speechEndedCallback = null;
        cb();
      }
    };

    this.speechAudio.play().catch(() => {
      // Fallback if MP3 is missing or blocked: play 3.5s synth roar then start march
      this.playSynthRoar();
      this.fallbackTimer = setTimeout(() => {
        this.isSpeechLocked = false;
        if (this.speechEndedCallback) {
          const cb = this.speechEndedCallback;
          this.speechEndedCallback = null;
          cb();
        }
      }, 3500);
    });
  }

  // Skip speech immediately and unleash the march
  skipSpeech() {
    if (this.speechAudio) {
      this.speechAudio.pause();
      this.speechAudio.currentTime = 0;
    }
    this.isSpeechLocked = false;
    if (this.fallbackTimer) {
      clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    if (this.speechEndedCallback) {
      const cb = this.speechEndedCallback;
      this.speechEndedCallback = null;
      cb();
    }
  }

  // Start looping footsteps.mp3 during the march
  startFootstepsLoop(playbackRate = 1) {
    if (this.isSpeechLocked) return;
    this.initAudioElements();
    this.footstepsAudio.currentTime = 0;
    this.footstepsAudio.muted = this.muted;
    this.footstepsAudio.volume = 0.85;
    this.footstepsAudio.playbackRate = Math.min(2.0, Math.max(0.6, playbackRate));

    this.footstepsAudio.play().catch(() => {
      // Fallback synth pulse if footsteps.mp3 is missing
      this.fallbackTimer = setInterval(() => {
        if (!this.muted && !this.isSpeechLocked) this.playSynthStep();
      }, 650 / playbackRate);
    });
  }

  setFootstepsPaused(paused) {
    if (!this.footstepsAudio) return;
    if (paused || this.isSpeechLocked) {
      this.footstepsAudio.pause();
    } else if (this.footstepsAudio.src) {
      this.footstepsAudio.play().catch(() => {});
    }
  }

  setFootstepsRate(rate) {
    if (this.footstepsAudio) {
      this.footstepsAudio.playbackRate = Math.min(2.0, Math.max(0.6, rate));
    }
  }

  stopFootsteps() {
    if (this.footstepsAudio) {
      this.footstepsAudio.pause();
      this.footstepsAudio.currentTime = 0;
    }
    if (this.fallbackTimer) {
      clearInterval(this.fallbackTimer);
      this.fallbackTimer = null;
    }
  }

  stopAll() {
    this.isSpeechLocked = false;
    this.speechEndedCallback = null;
    if (this.speechAudio) {
      this.speechAudio.pause();
      this.speechAudio.currentTime = 0;
    }
    this.stopFootsteps();
  }

  // Deep seismic impact when reaching the target country
  playTargetImpact() {
    this.stopFootsteps();
    if (this.muted) return;
    this.initWebAudio();
    const now = this.ctx.currentTime;

    const bufferSize = this.ctx.sampleRate * 1.4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(40, now + 1.3);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
    noise.stop(now + 1.4);
  }

  playSynthRoar() {
    if (this.muted) return;
    this.initWebAudio();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(85, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 2.5);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 2.6);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 2.65);
  }

  playSynthStep() {
    if (this.muted) return;
    this.initWebAudio();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(65, now);
    osc.frequency.exponentialRampToValueAtTime(22, now + 0.25);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }
}

export const soundEngine = new RumblingSoundEngine();
