/* ==========================================================================
   ChatFeed – fügt Nachrichten in den Verlauf ein (Bausteine: <template> in index.html)
   ========================================================================== */
const ChatFeed = {
  el() {
    return Dom.byId("chat-feed");
  },

  clear() {
    this.el().innerHTML = "";
  },

  add(node, instant) {
    if (!instant) node.classList.add("animate-in");
    this.el().appendChild(node);
  },

  // Einen Story-Schritt als Nachricht(en) darstellen
  appendStep(stepIdx, instant, wasSnoozed = false) {
    const step = Data.step(stepIdx);
    if (step.divider) this.appendDivider(step.divider, instant);

    switch (step.type) {
      case "didi-chat":
        this.appendDidi(step.text, step.clock, { bubble: ["ios-glass-card", "didi-bubble--chat"] }, instant);
        break;
      case "didi-reschedule":
        this.appendDidi(step.text, step.clock, { bubble: ["ios-glass-accent", "didi-bubble--chat"], chips: step.chips }, instant);
        break;
      case "user-chat":
        this.appendUser(step.text, step.clock, instant);
        break;
      case "scan-card":
        this.appendScanCard(instant);
        break;
      case "proactive-takeover":
        this.appendAlarmCard(stepIdx, instant, wasSnoozed);
        break;
      case "closing-dialogue":
        this.appendUser(step.userText, step.clock, instant);
        this.appendDidi(step.didiText, step.clock, { bubble: ["ios-glass-accent", "didi-bubble--wide"], chips: step.chips }, instant);
        break;
    }
    this.scrollToBottom();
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

  appendUser(text, clock, instant = false) {
    this.add(Dom.fill(Dom.fromTemplate("tpl-user-message"), { text, clock }), instant);
    this.scrollToBottom();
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
