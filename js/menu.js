// Kapitel-Menü (⋮ oben rechts): Sprung zu Kapitel 1–3. Kapitel 1 = komplette Zurücksetzung.
(function () {
  window.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("chapter-menu-btn");
    const menu = document.getElementById("chapter-menu");

    const setOpen = (open) => {
      menu.classList.toggle("hidden", !open);
      btn.setAttribute("aria-expanded", String(open));
    };

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(menu.classList.contains("hidden"));
    });
    document.addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));

    menu.querySelectorAll(".chapter-menu-item").forEach((item) => {
      item.addEventListener("click", () => {
        const chapter = Number(item.dataset.chapter);
        setOpen(false);
        switchMainTab("chat");
        if (chapter === 1) resetStory();
        else jumpToChapter(chapter);
      });
    });
  });
})();
