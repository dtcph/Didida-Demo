# Didida-Demo (디디다)

Interaktiver iOS-Prototyp (iPhone-Rahmen im Browser) für die Abschlusspräsentation "Design und Gründungsprojekt"
(GKS Visual Design 2026). Didida = proaktiver KI-Lernbegleiter ("Pacemaker") für Suneung-Prüflinge, Persona Jiwoo (지우).
Inhalte/Storyboard/Design-Specs: `didida_doku.md` (Quelle der Wahrheit). UI-Sprache Koreanisch, Doku/Kommentare Deutsch.
Offene Punkte: `TODO.md`.

## Stack

- Reines HTML/CSS/JS, kein Build, kein Tailwind. Wegen `fetch()` (`js/json/*.json`) nur über lokalen Server
  (Live Server / `python3 -m http.server`), nicht per file://. CDN: Pretendard, lottie-web 5.12.2.

## Struktur

- `index.html` – Markup mit sprechenden Klassen + `<template>`-Bausteine unten (alles, was per JS eingefügt wird).
  Konvention: `data-slot` = Text, `data-html` = HTML, `data-part` = optionaler Teil; Klicks per `data-action` (→ `Actions` in `js/main.js`).
- `style/` – ein CSS pro Bereich (Reihenfolge wie in index.html): base (Tokens, Reset, `.ios-glass-*`, Animationen), device,
  statusbar, nav, chat, composer, schedule, takeover, tabbar, island, home. Varianten `--x`, Zustände `.is-x` / `.hidden`.
- `js/` – je Datei ein globales Objekt: `core/` (Dom, State, Data), `ui/` (Island, Voice, Composer, ChatFeed, DocScan, WalkTimer,
  Takeover, Schedule, Tabs, ChapterMenu, Home+Device, Splash), `story/story.js` (Story), `input/keys.js`, `main.js`.
- `js/json/story.json` (17 Schritte: Texte, Alarme, `chips`, `audio`, `diText`/`diPriority`), `js/json/schedules.json` (Wochenpläne, Labels).
- `js/lottie/` – `logo-reveal.json` (Splash), `typing-indicator.json` (Tipp-Indikator vor jeder Chat-Nachricht).
- `audio/step-01…14.mp3` – Didis Sprachausgabe (TTS); Zuordnung je Schritt im Feld `audio` der story.json, abgespielt von `Voice`.
  Lokal per .gitignore: `audio/long/`, `didi-sprechtexte.txt`, `sample-imgs/`.
- `img/` – `Bezel.png` (Rahmen, 450×920, über allem, Bildschirm x 24..426 / y 23..897), `home.png`, Logos, Statusbar-Icons.

## Ablauf

- Start auf dem Home-Screen → Klick auf das Icon → Logo-Reveal (Splash) → `Story.reset()`. Home-Indikator → zurück, App setzt fort.
- ⋮-Menü: Kapitel 1–3 (`Story.reset()` / `jumpToChapter`). Pfeiltasten: → weiter (bestätigt Alarm), ← zurück.
- Eingabeleiste: ＋ = Datei-Upload (einziger Weg zu Scan), Textfeld = Typewriter, dann senden; Mikrofon = Nachricht direkt im Chat (getippt in der Bubble).
- Didis Nachrichten kommen nach Tipp-Indikator + Sprachausgabe und laufen automatisch weiter (`nextRoleHint` „디디 응답/질문"),
  gewartet wird bei Jiwoo-Nachrichten, Alarmen, Scan. Vollbild-Alarme: Schritte 10, 13–16 (`proactive-takeover`).
- Dynamic Island (`Island`): immer nur eine Info (höchste `diPriority`), keine Alerts bei offenem Alarm; Spaziertimer live.
- Sync Chat → Wochenplan: nach Schritt 12 Übertrag Mo → Mi, nach Schritt 17 gilt 50/10 für Di–Fr nachmittags.

## Design-Tokens (`style/base.css`, 60-30-10)

Weiß `#FFFFFF` / `--bg-secondary #F8F9FA`; Anthrazit `--ink-primary #18191B` (+ secondary/muted); Akzent `--accent-primary #FF9E6D`
(`--accent-hover`, `--accent-tint`, `--accent-glow`, pulsierend `--accent-pulse`). Schrift Pretendard.

## Konventionen

- Arbeitsbranch `V3` (V1 = Tailwind-Stand, V2 = Refactor ohne Tailwind). Skripte nur in `js/`, Styles nur in `style/`,
  keine Inline-Styles/`onclick`. Neue Elemente: Klasse in der passenden CSS-Datei; per JS erzeugtes Markup als `<template>`.
- Kein Build-Tool einführen, ohne Absprache.
