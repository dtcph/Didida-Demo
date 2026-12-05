/* ==========================================================================
   Schedule – Wochenplan-Tab (Daten: js/json/schedules.json)
   ========================================================================== */
const Schedule = {
  DAYS: ["월", "화", "수", "목", "금", "토", "일"],
  FIFTY_TEN_DAYS: ["화", "수", "목", "금"],
  CARRY_DAYS: ["월", "수"],
  VISIBLE_ROWS: 5, // ab mehr Einträgen erscheint der Scroll-Hinweis

  labels() {
    return Data.schedules.labels;
  },

  selectDay(day) {
    State.selectedWeekday = day;
    this.render();
  },

  render() {
    this.renderPills();
    this.renderTimeline();
  },

  // ---------- Wochentage ----------
  renderPills() {
    const container = Dom.byId("weekday-pills");
    container.replaceChildren(...this.DAYS.map((day) => this.buildPill(day)));
  },

  buildPill(day) {
    const selected = day === State.selectedWeekday;
    const showDot =
      (State.rescheduled && this.CARRY_DAYS.includes(day)) ||
      (State.fiftyTen && this.FIFTY_TEN_DAYS.includes(day));
    const variant = selected ? "selected" : "idle";

    const pill = Dom.fill(Dom.fromTemplate("tpl-weekday-pill"), {
      day,
      date: Data.schedules.dates[day],
    });
    pill.dataset.day = day;
    pill.classList.add(`weekday-pill--${variant}`);
    pill.querySelector(".weekday-pill-date").classList.add(`weekday-pill-date--${variant}`);
    if (showDot) pill.querySelector(".weekday-pill-dot").classList.add(`weekday-pill-dot--${variant}`);
    return pill;
  },

  // ---------- Timeline ----------
  itemsForDay(day) {
    const s = Data.schedules;
    let items = s.base[day] || [];
    if (State.fiftyTen && s.fiftyTen[day]) items = s.fiftyTen[day];
    // Mittwochs-Übertrag erst nach der Planänderung (Schritt 12) zeigen
    return items.filter((item) => !(item.isCarryOverItem && !State.rescheduled));
  },

  renderTimeline() {
    const day = State.selectedWeekday;
    const items = this.itemsForDay(day);
    const L = this.labels();

    Dom.byId("schedule-day-heading").textContent = `${day}요일 일정 · ${items.length}개 항목`;
    Dom.byId("scroll-hint-label").textContent =
      items.length > this.VISIBLE_ROWS ? `총 ${items.length}개 · 아래로 스크롤 ↕` : "전체 일정 표시 중";

    // Badge und 50/10-Banner
    const badge = Dom.byId("schedule-mode-badge");
    const banner = Dom.byId("fifty-ten-banner");
    let mode = "base";
    if (State.fiftyTen) mode = "fiftyten";
    else if (State.rescheduled) mode = "rescheduled";
    banner.classList.toggle("hidden", mode !== "fiftyten");
    badge.className = `schedule-badge schedule-badge--${mode}`;
    badge.textContent = { base: L.badgeBase, rescheduled: L.badgeRescheduled, fiftyten: L.badgeFiftyTen }[mode];

    Dom.byId("timeline-scroll-box").replaceChildren(...items.map((item) => this.buildRow(item)));
  },

  // Variante einer Zeile bestimmen (spätere Regeln überschreiben frühere)
  rowVariant(item) {
    const L = this.labels();
    const v = { row: "default", text: "default", tag: "default", title: item.title, tagText: item.tag, hasTag: !!item.tag };
    if (item.isBreak) Object.assign(v, { row: "break", tag: "break", hasTag: true });
    if (item.isSocial) Object.assign(v, { row: "social", tag: "social", hasTag: true });
    if (item.isAccent) Object.assign(v, { tag: "accent", hasTag: true });
    if (item.isRescheduledTarget && State.rescheduled)
      Object.assign(v, { row: "rescheduled", tag: "rescheduled", title: item.rescheduledTitle, hasTag: true });
    if (item.isMovedAway && State.rescheduled)
      Object.assign(v, { row: "moved", text: "moved", tag: "moved", tagText: L.movedAway, hasTag: true });
    if (item.isCarryOverItem && State.rescheduled)
      Object.assign(v, { row: "carry", tag: "carry", tagText: L.carryOver, hasTag: true });
    return v;
  },

  buildRow(item) {
    const v = this.rowVariant(item);
    const row = Dom.fill(Dom.fromTemplate("tpl-timeline-row"), {
      time: item.time,
      title: v.title,
      tag: String(v.tagText),
    });
    row.classList.add(`timeline-row--${v.row}`);
    if (v.row === "carry") row.classList.add("ios-glass-accent");
    row.querySelector(".timeline-time").classList.add(`timeline-time--${v.text}`);
    row.querySelector(".timeline-title").classList.add(`timeline-title--${v.text}`);
    if (v.hasTag) row.querySelector(".timeline-tag").classList.add(`timeline-tag--${v.tag}`);
    else Dom.removePart(row, "tag");
    return row;
  },
};
