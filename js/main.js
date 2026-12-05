/* ==========================================================================
   main – Start: Event-Verknüpfungen
   Buttons im Markup/Templates tragen data-action="…"; hier wird zugeordnet,
   was beim Klick passiert.
   ========================================================================== */
const Actions = {
  advance: () => Story.advance("field"), // Eingabefeld
  mic: () => Story.advance("mic"), // Mikrofon
  attach: () => Story.advance("attach"), // ＋ (Datei-Upload)
  tab: (el) => Tabs.show(el.dataset.tab),
  scan: () => DocScan.run(),
  "replay-takeover": (el) => Takeover.open(Number(el.dataset.step), true),
  "takeover-confirm": () => Takeover.confirm(),
  "takeover-cancel": () => Takeover.cancel(),
  weekday: (el) => Schedule.selectDay(el.dataset.day),
};

window.addEventListener("resize", () => Device.fit());

window.addEventListener("DOMContentLoaded", () => {
  Device.fit();
  Splash.load();
  ChapterMenu.init();
  Keys.init();

  Dom.byId("didida-launcher").addEventListener("click", () => Home.openApp());
  Dom.byId("home-indicator-btn").addEventListener("click", () => Home.goHome());

  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (el && Actions[el.dataset.action]) Actions[el.dataset.action](el);
  });
});
