/* ==========================================================================
   Voice – Sprachausgabe von Didi (vorab erzeugte MP3s in audio/, Zuordnung je Schritt
   in js/json/story.json: "audio": ["audio/step-01.mp3", …]; mehrere Dateien laufen nacheinander)
   ========================================================================== */
const Voice = {
  ENABLED: true, // false = Demo komplett stumm
  audio: null,
  queue: [],
  playing: false,
  endCallbacks: [],

  isPlaying() {
    return this.playing;
  },

  // Dateien nacheinander abspielen (ersetzt laufende Ausgabe)
  play(files) {
    this.stop();
    if (!this.ENABLED || !files || !files.length) return;
    this.queue = [...files];
    this.playing = true;
    this.next();
  },

  next() {
    const file = this.queue.shift();
    if (!file) {
      this.playing = false;
      const done = this.endCallbacks;
      this.endCallbacks = [];
      done.forEach((fn) => fn());
      return;
    }
    const a = new Audio(file);
    this.audio = a;
    a.onended = () => this.next();
    a.onerror = () => this.next(); // fehlende Datei: überspringen, Demo läuft weiter
    a.play().catch(() => this.next()); // z. B. Browser blockiert Autoplay
  },

  // sofort stoppen (Navigation, Alarm bestätigt, Neustart); wartende Callbacks entfallen
  stop() {
    this.queue = [];
    this.endCallbacks = [];
    this.playing = false;
    if (this.audio) {
      this.audio.onended = null;
      this.audio.onerror = null;
      this.audio.pause();
      this.audio = null;
    }
  },

  // fn aufrufen, sobald die Ausgabe fertig ist (sofort, wenn nichts läuft)
  onEnd(fn) {
    if (!this.playing) fn();
    else this.endCallbacks.push(fn);
  },
};
