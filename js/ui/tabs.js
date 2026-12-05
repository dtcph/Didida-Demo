/* ==========================================================================
   Tabs – Umschalten zwischen „디디 채팅“ und „주간 일정“
   ========================================================================== */
const Tabs = {
  TITLES: { chat: "디디 채팅", schedule: "주간 일정" },

  isScheduleOpen() {
    return !Dom.byId("tab-view-schedule").classList.contains("hidden");
  },

  setButton(id, active) {
    const btn = Dom.byId(id);
    btn.classList.toggle("tab-btn--active", active);
    btn.classList.toggle("tab-btn--idle", !active);
  },

  show(tab) {
    const isChat = tab === "chat";
    Dom.byId("tab-view-chat").classList.toggle("hidden", !isChat);
    Dom.byId("tab-view-schedule").classList.toggle("hidden", isChat);
    Dom.byId("navbar-title").textContent = this.TITLES[tab];
    this.setButton("main-tab-chat", isChat);
    this.setButton("main-tab-schedule", !isChat);
    if (!isChat) {
      Dom.byId("schedule-tab-dot").classList.add("hidden");
      Schedule.render();
    }
  },
};
