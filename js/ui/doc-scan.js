/* ==========================================================================
   DocScan – Scan der 3 Fotos auf der Scan-Karte (Schritt 2)
   ========================================================================== */
const DocScan = {
  DURATION_MS: 900,

  // Karte auf „vorher“ (idle) oder „nachher“ (done) setzen; Texte aus data-idle / data-done
  applyState(card, done) {
    const status = card.querySelector(".scan-card-status");
    status.textContent = done ? status.dataset.done : status.dataset.idle;
    status.classList.toggle("is-done", done);
    card.querySelectorAll(".scan-doc-pill").forEach((pill) => {
      pill.textContent = done ? pill.dataset.done : pill.dataset.idle;
      pill.classList.toggle("is-done", done);
    });
    if (done) Dom.removePart(card, "button");
  },

  run() {
    if (State.docsScanned) return;
    State.docsScanned = true;

    const beam = Dom.byId("scan-beam-bar");
    const btn = Dom.byId("inline-scan-btn");
    if (btn) {
      btn.disabled = true;
      btn.textContent = btn.dataset.busy;
    }
    if (beam) {
      beam.classList.remove("hidden");
      beam.classList.add("scan-beam");
    }

    setTimeout(() => {
      const card = beam ? beam.closest(".scan-card") : null;
      if (card) this.applyState(card, true);
      // weiter zu Schritt 3 (Scan-Ergebnis)
      State.stepIndex = 2;
      Story.render(2, false);
    }, this.DURATION_MS);
  },
};
