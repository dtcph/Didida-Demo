/* ==========================================================================
   ChapterMenu – ⋮-Menü oben rechts: Sprung zu Kapitel 1–3
   (Kapitel 1 = komplette Zurücksetzung der Story)
   ========================================================================== */
const ChapterMenu = {
  setOpen(open) {
    Dom.byId("chapter-menu").classList.toggle("hidden", !open);
    Dom.byId("chapter-menu-btn").setAttribute("aria-expanded", String(open));
  },

  isOpen() {
    return !Dom.byId("chapter-menu").classList.contains("hidden");
  },

  // aktives Kapitel mit Häkchen markieren
  markActive(chapter) {
    document.querySelectorAll(".chapter-menu-item").forEach((el) => {
      el.classList.toggle("is-active", Number(el.dataset.chapter) === chapter);
    });
  },

  setProgress(num, total) {
    Dom.byId("step-progress-text").textContent = `메시지 ${num} / ${total}`;
  },

  init() {
    Dom.byId("chapter-menu-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      this.setOpen(!this.isOpen());
    });
    document.addEventListener("click", () => this.setOpen(false));
    document.addEventListener("keydown", (e) => e.key === "Escape" && this.setOpen(false));

    document.querySelectorAll(".chapter-menu-item").forEach((item) => {
      item.addEventListener("click", () => {
        const chapter = Number(item.dataset.chapter);
        this.setOpen(false);
        Tabs.show("chat");
        if (chapter === 1) Story.reset();
        else Story.jumpToChapter(chapter);
      });
    });
  },
};
