/* ==========================================================================
   Story – Ablauf der 17 Schritte (Daten: js/json/story.json)
   Didis Nachrichten laufen automatisch im Abstand von 0,5 s nach. Gewartet
   wird nur, wenn Eingabe nötig ist: Jiwoo sendet (nextRoleHint „지우…“),
   Vollbild-Alarm („디디 먼저 알림“) oder Dokument-Scan (Schritt 2).
   ========================================================================== */
const Story = {
  AUTO_ADVANCE_DELAY_MS: 500,
  autoTimer: null,

  count() {
    return Data.steps.length;
  },

  // ---------- automatisches Weiterlaufen ----------
  cancelAutoAdvance() {
    clearTimeout(this.autoTimer);
    this.autoTimer = null;
  },

  scheduleAutoAdvance(idx) {
    this.cancelAutoAdvance();
    const step = Data.step(idx);
    if (!step || step.isFinalStep) return;
    if (step.type === "scan-card" && !State.docsScanned) return;
    if (step.type === "proactive-takeover") return;
    const hint = step.nextRoleHint || "";
    if (!hint.startsWith("디디 응답") && !hint.startsWith("디디 질문")) return;
    this.autoTimer = setTimeout(() => {
      this.autoTimer = null;
      if (State.stepIndex === idx) this.advance();
    }, this.AUTO_ADVANCE_DELAY_MS);
  },

  // ---------- Navigation ----------
  reset() {
    this.cancelAutoAdvance();
    Composer.clear();
    State.resetStory();
    Takeover.stepIdx = null;
    WalkTimer.reset();
    Island.reset();
    Takeover.overlay().classList.add("hidden");
    Dom.byId("schedule-tab-dot").classList.add("hidden");
    ChatFeed.clear();
    this.render(0, false);
    Schedule.render();
  },

  // einen Schritt weiter (Senden-Button, Pfeiltaste →)
  advance() {
    this.cancelAutoAdvance();
    const step = Data.step(State.stepIndex);

    // letzter Schritt: Wochenplan am Dienstag öffnen (50/10-Muster zeigen)
    if (step && step.isFinalStep) {
      State.selectedWeekday = "화";
      Tabs.show("schedule");
      return;
    }
    // Schritt 2: erst scannen
    if (step && step.type === "scan-card" && !State.docsScanned) {
      DocScan.run();
      return;
    }
    if (Composer.isTyping()) return; // Jiwoo tippt gerade
    if (State.stepIndex < this.count() - 1) {
      // Nächster Schritt ist Jiwoos Nachricht: erst in der Eingabeleiste tippen, dann abschicken
      if ((step.nextRoleHint || "").startsWith("지우") && step.nextPreview) {
        const idx = State.stepIndex;
        Composer.typeAndSend(step.nextPreview, () => {
          if (State.stepIndex === idx) this.goNext();
        });
        return;
      }
      this.goNext();
    }
  },

  goNext() {
    WalkTimer.stop(); // Story geht weiter → Spaziertimer endet
    State.stepIndex += 1;
    this.render(State.stepIndex, false);
  },

  // einen Schritt zurück (Pfeiltaste ←)
  back() {
    if (State.stepIndex > 0) this.jumpToStep(State.stepIndex - 1, true);
  },

  jumpToChapter(chapter) {
    const idx = Data.steps.findIndex((s) => s.chapter === chapter);
    if (idx !== -1) this.jumpToStep(idx);
  },

  // Chat bis zum Zielschritt neu aufbauen (frühere Schritte sofort, Ziel animiert).
  // stayHere: kein automatisches Weiterlaufen (für „Zurück“)
  jumpToStep(idx, stayHere = false) {
    this.cancelAutoAdvance();
    WalkTimer.stop();
    Island.reset();
    if (idx < 0 || idx >= this.count()) return;

    State.docsScanned = idx > 1;
    State.rescheduled = idx >= 11;
    State.fiftyTen = idx >= 16;
    Takeover.close();

    ChatFeed.clear();
    for (let i = 0; i < idx; i++) ChatFeed.appendStep(i, true);

    State.stepIndex = idx;
    this.render(idx, false);
    if (stayHere) this.cancelAutoAdvance();

    Dom.byId("schedule-tab-dot").classList.toggle("hidden", !(State.rescheduled || State.fiftyTen));
    Schedule.render();
  },

  // ---------- einen Schritt darstellen ----------
  render(idx, instant) {
    const step = Data.step(idx);
    if (!step) return;

    Dom.byId("ios-clock").textContent = step.clock;

    // Dynamic Island: Alert, wenn Didi sich etwas merkt (Füll-Texte „디디다 · …“ ausgenommen)
    if (!instant && step.diText && !step.diText.startsWith("디디다 ·")) {
      Island.alert(step.diText, step.diPriority || 0);
    }

    ChapterMenu.markActive(step.chapter);
    ChapterMenu.setProgress(step.num, this.count());

    // Eingabeleiste bleibt leer; Jiwoos Text wird erst beim Klick getippt (siehe advance)
    Composer.clear();

    // Schritt 12: Planänderung
    if (step.type === "didi-reschedule") {
      State.rescheduled = true;
      Dom.byId("schedule-tab-dot").classList.remove("hidden");
      Schedule.render();
    }
    // Schritt 17: 50/10-Nachmittage
    if (step.type === "closing-dialogue") {
      State.fiftyTen = true;
      Dom.byId("schedule-tab-dot").classList.remove("hidden");
      Schedule.render();
    }

    if (step.type === "proactive-takeover") Takeover.open(idx, false);
    else ChatFeed.appendStep(idx, instant);

    if (!instant) this.scheduleAutoAdvance(idx);
  },
};
