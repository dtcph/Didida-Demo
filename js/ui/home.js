/* ==========================================================================
   Home – Homescreen: Klick auf das DIDIDA-Icon öffnet die App,
   der Home-Indikator führt zurück (App-Zustand bleibt erhalten).
   Device – passt das Gerät an die Fenstergröße an (nur verkleinern).
   ========================================================================== */
const Home = {
  LAUNCH_MS: 600, // danach wird der Homescreen ausgeblendet

  el() {
    return Dom.byId("home-screen");
  },

  // Zoom-Ursprung = Mitte des Icons
  setOrigin() {
    const home = this.el();
    const icon = Dom.byId("didida-launcher").getBoundingClientRect();
    const box = home.getBoundingClientRect();
    const x = ((icon.left + icon.width / 2 - box.left) / box.width) * 100;
    const y = ((icon.top + icon.width / 2 - box.top) / box.height) * 100;
    home.style.transformOrigin = `${x}% ${y}%`;
  },

  // App ist offen (Homescreen weg und Splash vorbei)
  isAppOpen() {
    return this.el().classList.contains("gone") && !Splash.isShowing();
  },

  // Beim ersten Mal: Splash, dann Story starten; danach am letzten Stand weiter
  openApp() {
    const home = this.el();
    if (home.classList.contains("launching")) return;
    if (!Data.isReady()) return;
    this.setOrigin();
    if (!State.demoStarted) {
      State.demoStarted = true;
      Splash.playThenStart(() => Story.reset());
    }
    home.classList.add("launching");
    setTimeout(() => home.classList.add("gone"), this.LAUNCH_MS);
  },

  goHome() {
    const home = this.el();
    if (!home.classList.contains("launching")) return;
    this.setOrigin();
    home.classList.remove("gone");
    void home.offsetWidth; // Reflow, damit die Rück-Animation läuft
    home.classList.remove("launching");
  },
};

const Device = {
  WIDTH: 450,
  HEIGHT: 920,
  MARGIN: 24,

  fit() {
    const k = Math.min(1, (innerHeight - this.MARGIN) / this.HEIGHT, (innerWidth - this.MARGIN) / this.WIDTH);
    Dom.byId("device").style.zoom = k;
  },
};
