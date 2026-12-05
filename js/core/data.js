/* ==========================================================================
   Data – lädt die Inhalte aus js/json/
   - story.json      die 17 Storyboard-Schritte
   - schedules.json  Wochenpläne, Datumsangaben, Texte im Wochenplan
   Hinweis: fetch() klappt nur über einen lokalen Server (Live Server /
   python3 -m http.server), nicht per Doppelklick (file://).
   ========================================================================== */
const Data = {
  steps: [],
  schedules: null,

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
    return Promise.all([get("js/json/story.json"), get("js/json/schedules.json")])
      .then(([steps, schedules]) => {
        this.steps = steps;
        this.schedules = schedules;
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
