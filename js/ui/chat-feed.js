/* ==========================================================================
   ChatFeed – fügt Nachrichten in den Verlauf ein (Bausteine: <template> in index.html)
   ========================================================================== */
const ChatFeed = {
  el() {
    return Dom.byId("chat-feed");
  },

  INDICATOR_MS: 1200, // so lange ist der Tipp-Indikator (Lottie) vor einer Nachricht zu sehen
  GAP_MS: 300, // Pause zwischen Jiwoos Nachricht und dem Indikator für Didis Antwort

  typeTimer: null, // laufende Typewriter-Animation einer Sprachnachricht
  timers: new Set(), // geplante Schritte (Indikator → Nachricht)
  indicatorAnim: null,

  isTyping() {
    return this.typeTimer !== null || this.timers.size > 0;
  },

  later(ms, fn) {
    const id = setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, ms);
    this.timers.add(id);
  },

  clear() {
    clearTimeout(this.typeTimer);
    this.typeTimer = null;
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    this.removeIndicator();
    this.el().innerHTML = "";
  },

  // ---------- Tipp-Indikator (Lottie: js/lottie/typing-indicator.json) ----------
  // side: "didi" (links, mit Avatar) oder "user" (rechts)
  showIndicator(side) {
    this.removeIndicator();
    const row = Dom.fromTemplate("tpl-typing-indicator");
    row.classList.add(`typing-row--${side}`);
    this.add(row, false);
    if (window.lottie && Data.typingAnim) {
      this.indicatorAnim = lottie.loadAnimation({
        container: row.querySelector(".typing-lottie"),
        renderer: "svg",
        loop: true,
        autoplay: true,
        animationData: Data.typingAnim,
        rendererSettings: { viewBoxSize: "36 20 72 50" }, // auf die drei Punkte zuschneiden
      });
    }
    this.scrollToBottom();
  },

  removeIndicator() {
    if (this.indicatorAnim) {
      this.indicatorAnim.destroy();
      this.indicatorAnim = null;
    }
    this.el()
      .querySelectorAll(".typing-row")
      .forEach((n) => n.remove());
  },

  // Indikator zeigen, dann build() ausführen. Rückgabe: Dauer bis build() in ms (0 bei instant)
  withIndicator(side, instant, delayMs, build) {
    if (instant) {
      build();
      return 0;
    }
    this.later(delayMs, () => this.showIndicator(side));
    this.later(delayMs + this.INDICATOR_MS, () => {
      this.removeIndicator();
      build();
      this.scrollToBottom();
    });
    return delayMs + this.INDICATOR_MS;
  },

  // Dauer der Typewriter-Animation einer Sprachnachricht (0 = Nachricht erscheint sofort)
  voiceDuration(text, voice) {
    if (!voice || !text || text.includes("<")) return 0;
    return Composer.START_DELAY_MS + Array.from(text).length * Composer.TYPE_DELAY_MS;
  },

  add(node, instant) {
    if (!instant) node.classList.add("animate-in");
    this.el().appendChild(node);
  },

  // Einen Story-Schritt als Nachricht(en) darstellen. Jede Chat-Nachricht (Didi und Jiwoo per Textfeld) kommt
  // erst nach dem Tipp-Indikator. voice: Jiwoos Nachricht wird in der Bubble „getippt“ (Mikrofon).
  // Rückgabe: Gesamtdauer in ms, bis alles zu sehen ist (für das Auto-Weiterlaufen).
  appendStep(stepIdx, instant, wasSnoozed = false, voice = false) {
    let totalMs = 0;
    const step = Data.step(stepIdx);
    if (step.divider) this.appendDivider(step.divider, instant);

    const didi = (text, bubble, delay = 0) =>
      this.withIndicator("didi", instant, delay, () => {
        this.appendDidi(text, step.clock, { bubble, chips: step.chips }, instant);
        if (!instant) Voice.play(step.audio); // Sprachausgabe, sobald die Nachricht erscheint
      });
    const user = (text, delay = 0) => {
      // Sprachnachricht (Mikrofon): kein Indikator, die Nachricht erscheint direkt und wird getippt
      const end = this.withIndicator("user", instant || voice, delay, () => this.appendUser(text, step.clock, instant, voice));
      return instant ? 0 : end + this.voiceDuration(text, voice);
    };

    switch (step.type) {
      case "didi-chat":
        totalMs = didi(step.text, ["ios-glass-card", "didi-bubble--chat"]);
        break;
      case "didi-reschedule":
        totalMs = didi(step.text, ["ios-glass-accent", "didi-bubble--chat"]);
        break;
      case "user-chat":
        totalMs = user(step.text);
        break;
      case "scan-card":
        this.appendScanCard(instant);
        break;
      case "proactive-takeover":
        this.appendAlarmCard(stepIdx, instant, wasSnoozed);
        break;
      case "closing-dialogue": {
        // Jiwoo, danach (nach ihrem Typewriter) Didi – jeweils mit eigenem Indikator
        const userEnd = user(step.userText);
        totalMs = didi(step.didiText, ["ios-glass-accent", "didi-bubble--wide"], instant ? 0 : userEnd + this.GAP_MS);
        break;
      }
    }
    this.scrollToBottom();
    return totalMs;
  },

  appendDivider(text, instant) {
    this.add(Dom.fill(Dom.fromTemplate("tpl-chat-divider"), { text }), instant);
  },

  // Didi-Nachricht; opts.bubble = zusätzliche Klassen, opts.chips = Texte für Chips
  appendDidi(text, clock, opts, instant) {
    const row = Dom.fill(Dom.fromTemplate("tpl-didi-message"), { text, clock });
    Dom.part(row, "bubble").classList.add(...opts.bubble);
    const chipRow = Dom.part(row, "chips");
    if (opts.chips && opts.chips.length) {
      chipRow.append(...opts.chips.map((t) => Dom.fill(Dom.fromTemplate("tpl-chip"), { text: t })));
    } else {
      chipRow.remove();
    }
    this.add(row, instant);
  },

  // voice: Text erscheint per Typewriter in der Bubble (rechtsbündig). Rückgabe: Dauer in ms (0 = sofort).
  appendUser(text, clock, instant = false, voice = false) {
    const row = Dom.fill(Dom.fromTemplate("tpl-user-message"), { text, clock });
    this.add(row, instant);
    this.scrollToBottom();
    if (!voice || instant || !text || text.includes("<")) return 0;

    row.classList.add("user-row--voice");
    const out = row.querySelector(".user-bubble-text");
    const chars = Array.from(text);
    out.textContent = "";
    let i = 0;
    const tick = () => {
      i += 1;
      out.textContent = chars.slice(0, i).join("");
      this.scrollToBottom();
      if (i < chars.length) this.typeTimer = setTimeout(tick, Composer.TYPE_DELAY_MS);
      else this.typeTimer = null;
    };
    this.typeTimer = setTimeout(tick, Composer.START_DELAY_MS);
    return Composer.START_DELAY_MS + chars.length * Composer.TYPE_DELAY_MS;
  },

  appendScanCard(instant) {
    const card = Dom.fromTemplate("tpl-scan-card");
    DocScan.applyState(card, instant || State.docsScanned);
    this.add(card, instant);
  },

  appendAlarmCard(stepIdx, instant, wasSnoozed) {
    const t = Data.step(stepIdx).takeover;
    const row = Dom.fill(Dom.fromTemplate("tpl-alarm-card"), {
      time: t.time,
      title: t.chatCardTitle,
      text: t.chatCardText,
    });
    row.querySelector('[data-action="replay-takeover"]').dataset.step = stepIdx;
    if (!(t.startWalkTimer && !wasSnoozed)) Dom.removePart(row, "timer");
    this.add(row, instant);
  },

  scrollToBottom() {
    const feed = this.el();
    requestAnimationFrame(() => feed.scrollTo({ top: feed.scrollHeight, behavior: "smooth" }));
  },
};
