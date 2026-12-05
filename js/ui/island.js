/* ==========================================================================
   Island – Dynamic Island über dem Bezel
   - alert(text, priority): kurzer Alert. Es wird immer nur EINE Info gezeigt;
     kommen mehrere kurz hintereinander, gewinnt die höchste Priorität
     (bei Gleichstand die neueste).
   - setLive(text|null): dauerhafte Anzeige (z. B. 20-Min.-Spaziertimer)
   - Bei offenem Vollbild-Alarm werden keine Alerts gezeigt.
   ========================================================================== */
const Island = {
  BASE_WIDTH: 122, // Breite der Bezel-Insel in px
  BASE_HEIGHT: 36,
  MAX_WIDTH: 330,
  QUIET_MS: 900, // Alerts innerhalb dieser Pause werden gesammelt
  MAX_WAIT_MS: 2000, // spätestens nach dieser Zeit wird angezeigt
  SHOW_MS: 3400, // Anzeigedauer eines Alerts

  alertLines: [],
  pending: [],
  liveText: null,
  quietTimer: null,
  maxTimer: null,
  hideTimer: null,

  render() {
    const island = Dom.byId("island");
    if (!island) return;
    const lines = this.alertLines.length ? this.alertLines : this.liveText ? [this.liveText] : [];
    island.classList.toggle("on", lines.length > 0);
    island.classList.toggle("is-live", !this.alertLines.length && !!this.liveText);
    if (!lines.length) {
      island.style.width = this.BASE_WIDTH + "px";
      island.style.height = this.BASE_HEIGHT + "px";
      return;
    }
    const content = Dom.byId("island-content");
    content.replaceChildren(...lines.map((text) => Dom.fill(Dom.fromTemplate("tpl-island-line"), { text })));
    island.style.width =
      Math.min(this.MAX_WIDTH, Math.max(this.BASE_WIDTH + 30, content.offsetWidth + 32)) + "px";
    island.style.height = this.BASE_HEIGHT + "px";
  },

  flush() {
    clearTimeout(this.quietTimer);
    clearTimeout(this.maxTimer);
    this.quietTimer = this.maxTimer = null;
    if (!this.pending.length) return;
    if (Takeover.isOpen()) {
      this.pending = [];
      return;
    }
    let best = this.pending[0];
    for (const a of this.pending) if (a.priority >= best.priority) best = a;
    this.alertLines = [best.text];
    this.pending = [];
    this.render();
    clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => {
      this.alertLines = [];
      this.render();
    }, this.SHOW_MS);
  },

  alert(text, priority = 0) {
    if (Takeover.isOpen()) return;
    this.pending.push({ text, priority });
    clearTimeout(this.quietTimer);
    this.quietTimer = setTimeout(() => this.flush(), this.QUIET_MS);
    if (!this.maxTimer) this.maxTimer = setTimeout(() => this.flush(), this.MAX_WAIT_MS);
  },

  // Alerts verwerfen (laufende und wartende); die Live-Anzeige bleibt
  clearAlerts() {
    clearTimeout(this.quietTimer);
    clearTimeout(this.maxTimer);
    clearTimeout(this.hideTimer);
    this.quietTimer = this.maxTimer = this.hideTimer = null;
    this.alertLines = [];
    this.pending = [];
    this.render();
  },

  setLive(text) {
    this.liveText = text || null;
    this.render();
  },

  reset() {
    this.liveText = null;
    this.clearAlerts();
  },
};
