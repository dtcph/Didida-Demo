// Homescreen: Klick auf das Didida-Icon öffnet die App, der Home-Indikator führt zurück.
(function () {
  let demoStarted = false;

  function homeEl() { return document.getElementById("home-screen"); }

  function setOrigin(home) {
    const icon = document.getElementById("didida-launcher").getBoundingClientRect();
    const box = home.getBoundingClientRect();
    const x = ((icon.left + icon.width / 2 - box.left) / box.width) * 100;
    const y = ((icon.top + icon.width / 2 - box.top) / box.height) * 100;
    home.style.transformOrigin = `${x}% ${y}%`;
  }

  // App öffnen: beim ersten Mal Demo starten, danach am letzten Stand weitermachen
  function openApp() {
    const home = homeEl();
    if (home.classList.contains("launching")) return;
    if (!STORY_STEPS.length) return; // story.json noch nicht (oder gar nicht) geladen
    setOrigin(home);
    if (!demoStarted) {
      demoStarted = true;
      playSplashThenStart();
    }
    home.classList.add("launching");
    setTimeout(() => home.classList.add("gone"), 600);
  }

  // Logo-Reveal (Lottie, einmal) auf Orange, danach startet die Story
  let splashAnim = null;
  const SPLASH_LAST_FRAME = 60; // Animation ist bis ca. Frame 60 aufgebaut, danach nur noch Halten
  const SPLASH_HOLD_MS = 600;

  function loadSplash() {
    if (!window.lottie) return; // CDN nicht erreichbar → Story startet ohne Splash
    splashAnim = lottie.loadAnimation({
      container: document.getElementById("splash-lottie"),
      renderer: "svg",
      loop: false,
      autoplay: false,
      path: "js/lottie/logo-reveal.json",
    });
  }

  function playSplashThenStart() {
    const splash = document.getElementById("splash");
    if (!splashAnim) {
      resetStory();
      return;
    }
    splash.classList.remove("hide");
    splash.classList.add("show");
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setTimeout(() => {
        resetStory(); // Story startet, sobald das Logo steht
        splash.classList.add("hide");
        setTimeout(() => splash.classList.remove("show"), 550);
      }, SPLASH_HOLD_MS);
    };
    splashAnim.addEventListener("complete", finish);
    splashAnim.playSegments([0, SPLASH_LAST_FRAME], true);
    setTimeout(finish, 6000); // Sicherheitsnetz, falls das Complete-Event ausbleibt
  }

  // Zurück zum Homescreen (App-Zustand bleibt erhalten)
  function goHome() {
    const home = homeEl();
    if (!home.classList.contains("launching")) return;
    setOrigin(home);
    home.classList.remove("gone");
    void home.offsetWidth; // Reflow, damit die Rück-Animation läuft
    home.classList.remove("launching");
  }

  // Gerät an die Fenstergröße anpassen (nur verkleinern)
  function fitDevice() {
    const d = document.getElementById("device");
    const k = Math.min(1, (innerHeight - 24) / 920, (innerWidth - 24) / 450);
    d.style.zoom = k;
  }

  window.addEventListener("resize", fitDevice);
  window.addEventListener("DOMContentLoaded", () => {
    fitDevice();
    loadSplash();
    document.getElementById("didida-launcher").addEventListener("click", openApp);
    document.getElementById("home-indicator-btn").addEventListener("click", goHome);
  });
})();
