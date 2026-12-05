// Dynamic Island über dem Bezel-Bild (exakt an der Position der Bezel-Insel).
// Ruhezustand: unsichtbar (die Bezel-Insel samt Kamera bleibt zu sehen).
// - showIslandAlert(text): Alert; mehrere Alerts kurz hintereinander werden zu EINER Insel
//   mit mehreren Zeilen zusammengefasst (max. 3)
// - setIslandLive(text|null): dauerhafte Live-Anzeige (z. B. 20-Min.-Spaziertimer)
(function () {
  const BASE_WIDTH = 122; // Breite der Bezel-Insel in px (Bezel 450x920)
  const BASE_HEIGHT = 36;
  const MAX_WIDTH = 330;
  const MAX_LINES = 3;
  const QUIET_MS = 900; // Alerts innerhalb dieser Pause werden gesammelt
  const MAX_WAIT_MS = 2000; // spätestens nach dieser Zeit wird angezeigt
  const SHOW_MS = 3400;

  let alertLines = [];
  let pending = [];
  let liveText = null;
  let quietTimer = null;
  let maxTimer = null;
  let hideTimer = null;

  function esc(t) {
    return String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  }

  function render() {
    const island = document.getElementById("island");
    if (!island) return;
    const lines = alertLines.length ? alertLines : liveText ? [liveText] : [];
    island.classList.toggle("on", lines.length > 0);
    island.classList.toggle("is-live", !alertLines.length && !!liveText);
    if (!lines.length) {
      island.style.width = BASE_WIDTH + "px";
      island.style.height = BASE_HEIGHT + "px";
      return;
    }
    const content = document.getElementById("island-content");
    content.innerHTML = lines
      .map((l) => `<div class="island-line"><span class="island-dot"></span><span>${esc(l)}</span></div>`)
      .join("");
    island.style.width =
      Math.min(MAX_WIDTH, Math.max(BASE_WIDTH + 30, content.offsetWidth + 32)) + "px";
    island.style.height = lines.length === 1 ? BASE_HEIGHT + "px" : 22 + lines.length * 22 + "px";
    island.classList.toggle("multi", lines.length > 1);
  }

  function flush() {
    clearTimeout(quietTimer);
    clearTimeout(maxTimer);
    quietTimer = maxTimer = null;
    if (!pending.length) return;
    alertLines = pending.slice(-MAX_LINES);
    pending = [];
    render();
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      alertLines = [];
      render();
    }, SHOW_MS);
  }

  window.showIslandAlert = function (text) {
    if (!pending.includes(text)) pending.push(text);
    clearTimeout(quietTimer);
    quietTimer = setTimeout(flush, QUIET_MS);
    if (!maxTimer) maxTimer = setTimeout(flush, MAX_WAIT_MS);
  };

  window.setIslandLive = function (text) {
    liveText = text || null;
    render();
  };

  window.resetIsland = function () {
    clearTimeout(quietTimer);
    clearTimeout(maxTimer);
    clearTimeout(hideTimer);
    quietTimer = maxTimer = hideTimer = null;
    alertLines = [];
    pending = [];
    liveText = null;
    render();
  };
})();
