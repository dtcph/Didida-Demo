/* ==========================================================================
   Data – lädt die Inhalte aus js/json/
   - story.json      die 17 Storyboard-Schritte
   - schedules.json  Wochenpläne, Datumsangaben, Texte im Wochenplan
   - ../lottie/typing-indicator.json  Tipp-Indikator (drei springende Punkte)
   Hinweis: fetch() klappt nur über einen lokalen Server (Live Server /
   python3 -m http.server), nicht per Doppelklick (file://).
   ========================================================================== */
const Data = {
  steps: [],
  schedules: null,
  typingAnim: null, // Lottie-Daten des Tipp-Indikators (optional)

  isReady() {
    return this.steps.length > 0 && !!this.schedules;
  },

  step(index) {
    return this.steps[index];
  },

  load() {
    const get = (path) =>
      fetch(path).then((r) => {
        if (!r.ok) throw new Error(`${path}: ${r.status}`);
        return r.json();
      });
    // Tipp-Indikator ist optional: fehlt die Datei, läuft die Demo ohne ihn
    const typing = get("js/lottie/typing-indicator.json").catch(() => null);
    return Promise.all([get("js/json/story.json"), get("js/json/schedules.json"), typing])
      .then(([steps, schedules, typingAnim]) => {
        this.steps = steps;
        this.schedules = schedules;
        this.typingAnim = typingAnim;
      })
      .catch((err) => {
        console.error("Daten konnten nicht geladen werden:", err);
        const show = () => {
          const msg = document.createElement("div");
          msg.className = "load-error";
          msg.innerHTML =
            "Storyboard (js/json/) konnte nicht geladen werden.<br/>Bitte die Seite über einen lokalen Server öffnen (z. B. Live Server).";
          document.body.appendChild(msg);
        };
        if (document.body) show();
        else document.addEventListener("DOMContentLoaded", show);
        throw err;
      });
  },
};

Data.ready = Data.load();
