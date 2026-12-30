// لحن بالكود فقط عبر Web Audio API بتوقيت تقريبي بالملي-ثانية لدورة ~21.6s
export class CodeMelodyPlayer {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.loopTimer = null;
    this.scheduledTimers = [];
    this.isPlaying = false;
    this.loopDurationMs = 21583;
    this.onBeat = null; // callback(intensity) لربط النبض بالباقة والقلب

    // [offsetMs, freqHz, durationSec, voiceType]
    this.events = [
      // 0.0s - 4.2s: افتتاحية بيانو ووتر هادئ
      [0,     261.63, 1.4, "pad"],
      [350,   523.25, 0.7, "piano"],
      [1150,  659.25, 0.8, "piano"],
      [2050,  783.99, 1.2, "piano"],
      [3200,  698.46, 0.9, "piano"],

      // 4.2s - 10.5s: جملة لحنية صاعدة (أقرب لجو الآهات والكوردات)
      [4200,  220.00, 2.2, "pad"],
      [4450,  880.00, 0.65, "lead"],
      [5150,  783.99, 0.55, "lead"],
      [5750,  659.25, 0.85, "lead"],
      [6650,  587.33, 0.55, "piano"],
      [7350,  659.25, 0.65, "piano"],
      [8100,  783.99, 1.1,  "lead"],
      [9250,  698.46, 0.9,  "piano"],

      // 10.5s - 17.5s: ذروة هادئة + إيقاع نبض خفيف
      [10500, 174.61, 2.8, "pad"],
      [10800, 698.46, 0.5, "lead"],
      [11400, 880.00, 0.5, "lead"],
      [12050, 1046.5, 0.8, "lead"],
      [12950, 987.77, 0.6, "lead"],
      [13650, 880.00, 0.7, "piano"],
      [14450, 783.99, 0.6, "piano"],
      [15200, 659.25, 0.9, "lead"],
      [16200, 587.33, 1.0, "piano"],

      // 17.5s - 21.58s: قفلة شاعرية للعودة للّوب
      [17500, 196.00, 3.6, "pad"],
      [17850, 783.99, 0.6, "piano"],
      [18650, 659.25, 0.7, "piano"],
      [19500, 587.33, 0.8, "piano"],
      [20400, 523.25, 1.1, "piano"],
    ];

    // نبضات إيقاع خفيفة (ms)
    this.beatsMs = [
      4200, 5150, 6100, 7050, 8000, 8950, 9900,
      10850, 11750, 12650, 13550, 14450, 15350, 16250, 17150,
    ];
  }

  _ensureContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.85;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  _playVoice(freq, dur, type) {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    if (type === "pad") {
      osc.type = "sine";
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(750, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    } else if (type === "lead") {
      osc.type = "triangle";
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1800, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.25);
    } else {
      osc.type = "sine";
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1500, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.35);
    }

    osc.frequency.setValueAtTime(freq, now);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);

    osc.start(now);
    osc.stop(now + dur + 0.45);
  }

  _playSoftBeat() {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.master);

    osc.start(now);
    osc.stop(now + 0.2);

    if (typeof this.onBeat === "function") {
      this.onBeat(1.0);
    }
  }

  _scheduleLoop() {
    this._clearScheduled();
    if (!this.isPlaying) return;

    for (const [ms, freq, dur, voice] of this.events) {
      const id = setTimeout(() => this._playVoice(freq, dur, voice), ms);
      this.scheduledTimers.push(id);
    }

    for (const ms of this.beatsMs) {
      const id = setTimeout(() => this._playSoftBeat(), ms);
      this.scheduledTimers.push(id);
    }

    this.loopTimer = setTimeout(() => this._scheduleLoop(), this.loopDurationMs);
  }

  _clearScheduled() {
    for (const id of this.scheduledTimers) clearTimeout(id);
    this.scheduledTimers = [];
    if (this.loopTimer) {
      clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
  }

  start() {
    if (this.isPlaying) return;
    this._ensureContext();
    this.isPlaying = true;
    this._scheduleLoop();
  }

  stop() {
    this.isPlaying = false;
    this._clearScheduled();
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }
}
