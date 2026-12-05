# Didida-Demo (디디다 / Didi Da)

Interaktiver iOS-Prototyp (iPhone-16-Pro-Rahmen im Browser) für die Abschlusspräsentation
im Kurs "Design und Gründungsprojekt" (GKS Visual Design, 2. Semester 2026).
Didida ist ein KI-gestützter, proaktiver Lernbegleiter und Tages-Schrittmacher ("Pacemaker") für
koreanische Prüfungsvorbereitende (Suneung). Persona: Jiwoo (지우), 19, lernt im Lernraum (독서실).
Tagline: „혼자가 아닌, 함께 걷는 하루의 페이스메이커". Produktkontext, Storyboard und
Design-Specs stehen in `didida_doku.md` (Quelle der Wahrheit für Inhalte).

## Stack

- Reines HTML/CSS/JS, kein Build, kein Framework, **kein Tailwind mehr** (seit V2: alle Styles stehen als
  normales CSS in `style/`). Öffnen per Browser (index.html) – wegen `fetch()` für `js/json/*.json`
  über einen lokalen Server (Live Server / `python3 -m http.server`), nicht per Doppelklick (file://).
- CDN: Schrift Pretendard, Lottie (`lottie-web` 5.12.2 via cdnjs) für den Logo-Reveal.
- Sprache der UI: Koreanisch (Doku, Kommentare und Regieanweisungen: Deutsch).

## Struktur

- `index.html` – gesamtes Markup mit sprechenden Klassen + `<template>`-Bausteine (unten in der Datei) für alles,
  was per JS eingefügt wird (Chat-Nachrichten, Scan-Karte, Alarm-Karte, Wochentag, Timeline-Zeile, Alert-Layout,
  Insel-Zeile). Template-Konvention: `data-slot` = Text, `data-html` = HTML, `data-part` = optionaler Teil.
  Klicks laufen über `data-action="…"` (Zuordnung in `js/main.js`, Objekt `Actions`).
- `style/` – ein CSS pro Bereich, Ladereihenfolge wie in index.html:
  `base.css` (Design-Tokens, Reset, `.hidden`, geteilte Glas-Oberflächen `.ios-glass-*`, `.ios-btn`, `.ios-scroll`,
  Animationen) → `device.css` → `statusbar.css` → `nav.css` (inkl. ⋮-Menü) → `chat.css` → `composer.css` →
  `schedule.css` → `takeover.css` (inkl. `.tk-*`-Klassen für die Alarm-Inhalte aus story.json und Alert-Layout) →
  `tabbar.css` (inkl. Home-Indikator) → `island.css` → `home.css` (inkl. Splash).
  Varianten als eigene Klassen, z. B. `.timeline-row--break`, `.weekday-pill--selected`, `.schedule-badge--fiftyten`;
  Zustände als `.is-done`, `.is-active`, `.hidden`. Farben über Tokens (`var(--accent-primary)` usw.).
- `js/` – je Datei ein Objekt (klassische Skripte, globale Konstanten, Ladereihenfolge in index.html):
  - `core/dom.js` `Dom` (Template-Helfer) · `core/state.js` `State` (Zustand) · `core/data.js` `Data` (lädt JSON, `Data.ready`)
  - `ui/island.js` `Island` · `ui/composer.js` `Composer` (Typewriter) · `ui/chat-feed.js` `ChatFeed` ·
    `ui/doc-scan.js` `DocScan` · `ui/walk-timer.js` `WalkTimer` · `ui/takeover.js` `Takeover` ·
    `ui/schedule.js` `Schedule` · `ui/tabs.js` `Tabs` · `ui/chapter-menu.js` `ChapterMenu` ·
    `ui/home.js` `Home` + `Device` · `ui/splash.js` `Splash`
  - `story/story.js` `Story` (reset, advance, back, jumpToChapter, jumpToStep, render, Auto-Advance)
  - `input/keys.js` `Keys` (Pfeiltasten) · `main.js` (Start + `Actions`)
- `js/json/story.json` – die 17 Storyboard-Schritte (Texte, Alarme inkl. `bodyHtml`, `chips`, `diText`/`diPriority`).
- `js/json/schedules.json` – Wochenpläne (`base`, `fiftyTen`), Datumsangaben (`dates`), Texte im Wochenplan (`labels`).
- `js/lottie/typing-indicator.json` – Tipp-Indikator (drei Punkte, aus `Chat typing indicator.lottie` entpackt): erscheint vor jeder
  Chat-Nachricht (Didi links, Jiwoo rechts, bei Jiwoo nur per Textfeld, nicht per Mikrofon; `ChatFeed.showIndicator`, Dauer `ChatFeed.INDICATOR_MS`), Template `tpl-typing-indicator`.
- `js/lottie/logo-reveal.json` – Lottie-Animation (weißes Logo, 30 fps), läuft beim ersten Öffnen einmal auf Orange (`#splash`).
- `img/Bezel.png` – iPhone-Rahmen (450x920, transparent, inkl. Dynamic Island), liegt per `.device-bezel`
  (z-index 200, `pointer-events:none`) über allem; Bildschirm = `.iphone-frame` in der Aussparung
  (x 24..426, y 23..897). `.device` wird per `zoom` (`Device.fit()`) ans Fenster angepasst.
  Darüber liegt `#island` (z-index 210, exakt auf der Bezel-Insel, Ruhezustand unsichtbar), gesteuert von `Island`:
  `Island.alert(text, priority)` – immer nur EINE Info; bei mehreren kurz hintereinander gewinnt die höchste
  `diPriority` (Gleichstand: neueste); bei offenem Vollbild-Alarm keine Alerts. `Island.setLive(text)` (Spaziertimer).
- `img/Status bar - iPhone.png` – nur der Icon-Ausschnitt (Signal/WLAN/Akku) wird per `.status-icons` genutzt;
  die Uhrzeit bleibt Text (`#ios-clock`).
- `img/home.png` – Home-Screen-Hintergrund (inkl. Gerätrahmen, per `background-size/position` abgeschnitten).
- `sample-imgs/` – lokale Beispiele, per .gitignore NICHT in git (alles, was die App braucht, nach `img/` kopieren).
- `didida_doku.md` – Projektdokumentation (Vision, Persona, Storyboard, CI/Design-Specs).

## Ablauf / Einstieg

- Seite startet auf dem Home-Screen (Bild + unsichtbarer Button `#didida-launcher` über dem orangen Icon).
- Erster Klick: Homescreen blendet aus, Logo-Reveal (`Splash`, Lottie Frame 0–60, einmal), danach `Story.reset()`.
  Fällt Lottie/CDN aus, startet die Story direkt.
- Home-Indikator (`#home-indicator-btn`) → zurück zum Home-Screen; App-Zustand bleibt, erneutes Öffnen setzt fort.
- Zurücksetzen: ⋮-Menü → Kapitel 1 (`Story.reset()`); Kapitel 2/3 → `Story.jumpToChapter(n)`.
- Pfeiltasten: → weiter (bestätigt auch einen offenen Alarm), ← einen Schritt zurück (`Story.back()`).

## Story-Logik

- Schritt-Typen: `didi-chat`, `user-chat`, `scan-card`, `didi-reschedule`, `proactive-takeover`, `closing-dialogue`
- Vollbild-Alarme (`디디 먼저 알림`): Schritte 10 (08:10), 13 (13:30), 14 (16:30), 15 (18:20), 16 (22:30); bleiben
  danach als klickbare Karten im Chat. Der Morgen-Alarm nutzt `takeover.layout: "alert"` (Template `tpl-alert`).
  „취소" wirkt wie der Haupt-Button; hat ein Alarm `secondaryBtn` (16:30 „미루기"), ersetzt es „취소" und schiebt auf.
- Auto-Advance (`Story.AUTO_ADVANCE_DELAY_MS = 500`): Didis Nachrichten laufen von selbst nach; gewartet wird bei
  Jiwoo-Nachrichten, Alarmen und dem Scan. Entscheidend ist `nextRoleHint`: „디디 응답/질문" = automatisch.
- Eingabeleiste (`Actions` in `js/main.js` → `Story.advance(via)`): **＋** (`attach`) = Datei-Upload, einziger Weg zu Schritt 1/Scan
  (Feld und Mikrofon tun dort nichts, ＋ sonst auch nichts); **Textfeld** (`advance`) = `Composer.typeAndSend` tippt `nextPreview`
  per Typewriter und schickt dann ab; **Mikrofon** (`mic`) = Jiwoos Nachricht erscheint direkt im Chat (Sprachnachricht, kein Tippen).
  Die Leiste bleibt sonst leer; während des Tippens werden weitere Klicks ignoriert. Pfeiltaste → verhält sich wie das Textfeld.
- Kapitel: 1 „일요일 온보딩", 2 „월요일 낮·조정", 3 „오후·저녁 회고" (⋮-Menü).
- Sync Chat → Wochenplan: nach Schritt 12 wandert `21:00 오답 복습` von Mo auf Mi; nach Schritt 17 gilt für Di–Fr
  nachmittags 50/10. Spaziertimer endet, sobald die Story weitergeht.

## Design-Tokens (60-30-10)

- Definiert in `style/base.css` (`:root`): 60 % Weiß `#FFFFFF`, `--bg-secondary #F8F9FA`, `--hairline #ECEEF0`;
  30 % `--ink-primary #18191B`, `--ink-user-bubble #232528`, `--ink-secondary #686D76`, `--ink-muted #A6ACB5`;
  10 % `--accent-primary #FF9E6D` (`--accent-hover #F28852`, `--accent-tint #FFF3EC`).
- Schrift Pretendard, Zahlen/Timer mit `font-variant-numeric: tabular-nums`.

## Konventionen

- Arbeitsbranch: `V2` (Refactor ohne Tailwind; `V1` = alter Stand mit Tailwind).
- Skripte nur in `js/`, Styles nur in `style/`, keine Inline-Styles/-Skripte und keine `onclick` in index.html.
- Neue Elemente: Klasse in der passenden CSS-Datei anlegen; per JS erzeugtes Markup als `<template>` in index.html.
- Kein Build-Tool einführen, solange nicht abgesprochen.
