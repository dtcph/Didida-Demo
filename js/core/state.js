/* ==========================================================================
   State – gemeinsamer Zustand der Demo
   ========================================================================== */
const State = {
  stepIndex: 0, // aktueller Story-Schritt (0..16)
  docsScanned: false, // Schritt 2: Fotos gescannt
  rescheduled: false, // ab Schritt 12: Planänderung (Familienessen)
  fiftyTen: false, // ab Schritt 17: 50/10-Nachmittage
  selectedWeekday: "월", // gewählter Tag im Wochenplan
  demoStarted: false, // App wurde einmal geöffnet (Splash gelaufen)

  resetStory() {
    this.stepIndex = 0;
    this.docsScanned = false;
    this.rescheduled = false;
    this.fiftyTen = false;
  },
};
