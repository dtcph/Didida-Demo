/* ==========================================================================
   WalkTimer – 20-Minuten-Spaziertimer (startet nach „휴식 수락“ um 16:30)
   ========================================================================== */
const WalkTimer = {
  START_SECONDS: 1198, // 19:58
  seconds: 1198,
  interval: null,

  format() {
    const mins = String(Math.floor(this.seconds / 60)).padStart(2, "0");
    const secs = String(this.seconds % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  },

  tick() {
    const chatText = Dom.byId("chat-walk-timer-text");
    if (chatText) chatText.textContent = `산책 타이머 · ${this.format()} 남음`;
    if (this.seconds > 0) {
      Island.setLive(`산책 휴식 · ${this.format()}`);
    } else {
      Island.setLive(null);
      Island.alert("산책 휴식 종료 · 복귀할 시간!");
    }
  },

  start() {
    clearInterval(this.interval);
    this.tick();
    this.interval = setInterval(() => {
      if (this.seconds > 0) {
        this.seconds -= 1;
        this.tick();
      }
    }, 1000);
  },

  // anhalten (Story geht weiter) – Live-Anzeige der Insel verschwindet
  stop() {
    clearInterval(this.interval);
    this.interval = null;
    Island.setLive(null);
  },

  // zurück auf 19:58 (beim Zurücksetzen der Story)
  reset() {
    clearInterval(this.interval);
    this.interval = null;
    this.seconds = this.START_SECONDS;
  },
};
