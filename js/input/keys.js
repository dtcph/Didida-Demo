/* ==========================================================================
   Keys – Pfeiltasten: → weiter (bestätigt auch einen offenen Alarm),
   ← einen Schritt zurück (im Wochenplan: zurück zum Chat)
   ========================================================================== */
const Keys = {
  init() {
    document.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      if (!Home.isAppOpen() || !Data.isReady()) return;
      e.preventDefault();

      const overlayOpen = Takeover.isOpen();
      const scheduleOpen = Tabs.isScheduleOpen();

      if (e.key === "ArrowRight") {
        if (overlayOpen) Takeover.confirm();
        else if (!scheduleOpen) Story.advance();
      } else if (scheduleOpen && !overlayOpen) {
        Tabs.show("chat");
      } else {
        Story.back();
      }
    });
  },
};
