/* ==========================================================================
   Takeover – Vollbild-Alarm („디디 먼저 알림“)
   - klassisches Layout: Badge, Icon, Uhrzeit, Titel, Inhalt aus story.json
   - Alert-Layout (takeover.layout = "alert"): Template „tpl-alert“
   - replay = erneut geöffnet über eine Alarm-Karte im Chat (fügt nichts hinzu)
   ========================================================================== */
const Takeover = {
  stepIdx: null,
  replay: false,

  overlay() {
    return Dom.byId("proactive-overlay");
  },

  isOpen() {
    const o = this.overlay();
    return !!o && !o.classList.contains("hidden");
  },

  current() {
    return Data.step(this.stepIdx).takeover;
  },

  primaryLabel(t) {
    return this.replay ? "확인" : t.primaryBtn;
  },

  // „취소“ – oder „미루기“, wenn der Alarm ein secondaryBtn hat (16:30)
  cancelLabel(t) {
    return !this.replay && t.secondaryBtn ? t.secondaryBtn : "취소";
  },

  open(stepIdx, replay) {
    const step = Data.step(stepIdx);
    if (!step || step.type !== "proactive-takeover") return;
    this.stepIdx = stepIdx;
    this.replay = replay;
    const t = step.takeover;

    Dom.byId("takeover-badge").textContent = t.badge;
    Dom.byId("takeover-icon").textContent = t.icon;
    Dom.byId("takeover-time-big").textContent = t.time;
    Dom.byId("takeover-title").textContent = t.title;
    Dom.byId("takeover-body").innerHTML = t.bodyHtml || "";

    const isAlert = t.layout === "alert";
    this.overlay().classList.toggle("alert-mode", isAlert);
    if (isAlert) this.renderAlert(t);

    const actions = Dom.byId("takeover-actions");
    actions.querySelector(".takeover-primary").textContent = this.primaryLabel(t);
    actions.querySelector(".takeover-cancel").textContent = this.cancelLabel(t);

    this.overlay().classList.remove("hidden");
    Island.clearAlerts(); // beim Vollbild-Alarm keine Insel-Alerts
    if (!replay) Voice.play(step.audio); // Sprachausgabe beim Erscheinen des Alarms
  },

  renderAlert(t) {
    const frag = Dom.fill(Dom.fromTemplate("tpl-alert"), {
      title: t.title,
      badge: t.badge,
      icon: t.alertIcon || t.icon,
      notesTitle: t.notesTitle,
      notesHighlight: t.notesHighlight || "",
      timetableTitle: t.timetableTitle,
      primary: this.primaryLabel(t),
      cancel: this.cancelLabel(t),
    });
    // Notizen direkt vor die hervorgehobene Notiz setzen
    const notes = t.notes.map((n) => {
      const p = document.createElement("p");
      p.className = "alert-note";
      p.textContent = n;
      return p;
    });
    Dom.part(frag, "notes").replaceWith(...notes);
    Dom.part(frag, "timetable").append(
      ...t.timetable.map((r) => Dom.fill(Dom.fromTemplate("tpl-alert-row"), r)),
    );
    Dom.byId("takeover-alert").replaceChildren(frag);
  },

  // Haupt-Button (und Zurück-Pfeil, Pfeiltaste →)
  confirm() {
    this.dismiss(false);
  },

  // „취소“ wirkt wie der Haupt-Button; „미루기“ schiebt den Alarm auf
  cancel() {
    const t = this.current();
    this.dismiss(!this.replay && !!t.secondaryBtn);
  },

  dismiss(wasSnoozed) {
    const stepIdx = this.stepIdx;
    Voice.stop();
    this.overlay().classList.add("hidden");
    this.stepIdx = null;
    if (this.replay || stepIdx === null) return;

    const step = Data.step(stepIdx);
    const t = step.takeover;
    ChatFeed.appendStep(stepIdx, false, wasSnoozed); // Karte bleibt im Verlauf
    if (t.userReplyAfterDismiss) ChatFeed.appendUser(t.userReplyAfterDismiss, step.clock, false);
    if (t.startWalkTimer && !wasSnoozed) WalkTimer.start();
  },

  close() {
    Voice.stop();
    this.overlay().classList.add("hidden");
    this.stepIdx = null;
  },
};
