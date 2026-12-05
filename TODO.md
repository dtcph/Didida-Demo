# TODO – Didida-Demo

## Offen
- [ ] **Wochenplan, 50/10-Ansicht:** Styling am Ende nochmal überarbeiten (Badge „50/10 휴식 적용됨", Zeilen/Tags der 50/10-Blöcke).
- [ ] **Audio prüfen:** einige Stellen klingen komisch (z. B. die Mittagessens-Zeile „점심시간이다, 맛있게 먹어!" / Schritt 12). Betroffene
      Zeilen in `didi-sprechtexte.txt` anpassen, neu erzeugen, `audio/step-xx.mp3` ersetzen.
- [ ] **Didis Reaktionen ergänzen:** auf manche Antworten/Nachrichten von Jiwoo fehlt eine Reaktion von Didi. Stellen im Storyboard
      durchgehen, Reaktionen (Text + Audio) in `story.json` ergänzen.
- [ ] `.ios-glass-accent`: Rand referenziert `--accent-border-gradient` (nicht mehr definiert) → Rand definieren (z. B. `--accent-pulse`).
- [ ] Optional: Stumm-Schalter für die Sprachausgabe (aktuell nur `Voice.ENABLED` im Code).

## Erledigt
- [x] V2: Refactor ohne Tailwind (CSS-Dateien pro Bereich, JS-Objekte, `<template>`-Bausteine, Story/Wochenplan in JSON).
- [x] Homescreen, Bezel, Dynamic Island, Splash (Lottie), Pfeiltasten, Auto-Advance.
- [x] Composer: ＋ = Upload, Textfeld = Typewriter, Mikrofon = Sprachnachricht direkt im Chat.
- [x] Tipp-Indikator (Lottie, orange) vor jeder Nachricht (bei Jiwoo nur per Textfeld).
- [x] Scan-Card mit rotierendem Verlauf, Tab-Leiste als Kreise (Tab-Name in der Navbar), Zeitformate vereinheitlicht (24 h).
- [x] Sprachausgabe: 14 TTS-Audios (`audio/`) eingebunden (`Voice`), Auto-Weiterlaufen wartet auf das Ende.
