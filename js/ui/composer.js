/* ==========================================================================
   Composer – Eingabeleiste: Jiwoos nächste Nachricht wird „getippt“
   ========================================================================== */
const Composer = {
  TYPE_DELAY_MS: 35, // Zeit pro Zeichen
  START_DELAY_MS: 250, // Anlauf vor dem ersten Zeichen
  timer: null,

  // Text in die Leiste tippen (leer = Leiste leeren)
  showPreview(text, instant) {
    const input = Dom.byId("chat-preview-input");
    clearTimeout(this.timer);
    this.timer = null;
    input.value = "";
    if (!text) return;
    if (instant) {
      input.value = text;
      return;
    }
    const chars = Array.from(text); // Emojis bleiben ganz
    let i = 0;
    const tick = () => {
      i += 1;
      input.value = chars.slice(0, i).join("");
      this.timer = i < chars.length ? setTimeout(tick, this.TYPE_DELAY_MS) : null;
    };
    this.timer = setTimeout(tick, this.START_DELAY_MS);
  },
};
