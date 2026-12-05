/* ==========================================================================
   Composer – Eingabeleiste: Jiwoos Nachricht wird nach dem Klick „getippt“
   und dann automatisch abgeschickt (Ablauf steuert Story.advance)
   ========================================================================== */
const Composer = {
  TYPE_DELAY_MS: 35, // Zeit pro Zeichen
  START_DELAY_MS: 250, // Anlauf vor dem ersten Zeichen
  SEND_DELAY_MS: 350, // Pause nach dem letzten Zeichen, bevor abgeschickt wird
  timer: null,
  typing: false,

  isTyping() {
    return this.typing;
  },

  // Tipp-Animation abbrechen und Leiste leeren
  clear() {
    clearTimeout(this.timer);
    this.timer = null;
    this.typing = false;
    Dom.byId("chat-preview-input").value = "";
  },

  // Text tippen, danach Leiste leeren und onSent() aufrufen (= Nachricht erscheint im Chat)
  typeAndSend(text, onSent) {
    this.clear();
    if (!text) {
      onSent();
      return;
    }
    const input = Dom.byId("chat-preview-input");
    const chars = Array.from(text); // Emojis bleiben ganz
    let i = 0;
    this.typing = true;
    const tick = () => {
      i += 1;
      input.value = chars.slice(0, i).join("");
      this.timer = setTimeout(i < chars.length ? tick : send, i < chars.length ? this.TYPE_DELAY_MS : this.SEND_DELAY_MS);
    };
    const send = () => {
      this.clear();
      onSent();
    };
    this.timer = setTimeout(tick, this.START_DELAY_MS);
  },
};
