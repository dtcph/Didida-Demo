/* ==========================================================================
   Splash – Lottie-Logo-Reveal (js/lottie/logo-reveal.json) auf Orange,
   läuft einmal beim ersten Öffnen, danach startet die Story.
   ========================================================================== */
const Splash = {
  LAST_FRAME: 60, // bis hier ist das Logo aufgebaut, danach nur noch Halten
  HOLD_MS: 600, // so lange steht das fertige Logo
  FADE_MS: 550,
  SAFETY_MS: 6000, // falls das Complete-Event ausbleibt
  anim: null,

  el() {
    return Dom.byId("splash");
  },

  isShowing() {
    return this.el().classList.contains("show");
  },

  load() {
    if (!window.lottie) return; // CDN nicht erreichbar → Story startet ohne Splash
    this.anim = lottie.loadAnimation({
      container: Dom.byId("splash-lottie"),
      renderer: "svg",
      loop: false,
      autoplay: false,
      path: "js/lottie/logo-reveal.json",
    });
  },

  playThenStart(onDone) {
    const splash = this.el();
    if (!this.anim) {
      onDone();
      return;
    }
    splash.classList.remove("hide");
    splash.classList.add("show");
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setTimeout(() => {
        onDone();
        splash.classList.add("hide");
        setTimeout(() => splash.classList.remove("show"), this.FADE_MS);
      }, this.HOLD_MS);
    };
    this.anim.addEventListener("complete", finish);
    this.anim.playSegments([0, this.LAST_FRAME], true);
    setTimeout(finish, this.SAFETY_MS);
  },
};
