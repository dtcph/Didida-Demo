// Pfeiltasten: → weiter in der Story (wie der Senden-Button), ← einen Schritt zurück.
(function () {
  function appIsOpen() {
    const home = document.getElementById("home-screen");
    const splash = document.getElementById("splash");
    return home.classList.contains("gone") && !splash.classList.contains("show");
  }

  document.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    if (!appIsOpen() || !STORY_STEPS.length) return;
    e.preventDefault();

    const overlay = document.getElementById("proactive-overlay");
    const overlayOpen = !overlay.classList.contains("hidden");
    const scheduleOpen = !document.getElementById("tab-view-schedule").classList.contains("hidden");

    if (e.key === "ArrowRight") {
      if (overlayOpen) {
        // Alarm bestätigen wie der Haupt-Button
        const primary = overlay.querySelector(".alert-primary") || document.querySelector("#takeover-actions button");
        if (primary) primary.click();
      } else if (!scheduleOpen) {
        advanceStoryStep();
      }
    } else {
      if (scheduleOpen && !overlayOpen) switchMainTab("chat");
      else goBackStoryStep();
    }
  });
})();
