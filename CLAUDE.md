# Didida-Demo (디디다 / Didi Da)

Interaktiver iOS-Prototyp (iPhone-16-Pro-Rahmen im Browser) für die Abschlusspräsentation
im Kurs "Design und Gründungsprojekt" (GKS Visual Design, 2. Semester 2026).
Didida ist ein KI-gestützter, proaktiver Lernbegleiter und Tages-Schrittmacher ("Pacemaker") für
koreanische Prüfungsvorbereitende (Suneung). Persona: Jiwoo (지우), 19, lernt im Lernraum (독서실).
Tagline: „혼자가 아닌, 함께 걷는 하루의 페이스메이커". Produktkontext, Storyboard und
Design-Specs stehen in `didida_doku.md` (Quelle der Wahrheit für Inhalte).

## Stack

- Reines HTML/CSS/JS, kein Build, kein Framework. Öffnen per Browser (index.html) – wegen `fetch()` für `js/json/story.json`
  über einen lokalen Server (Live Server / `python3 -m http.server`), nicht per Doppelklick (file://).
- Lottie (`lottie-web` 5.12.2 via cdnjs) für den Logo-Reveal. Tailwind via CDN (`cdn.tailwindcss.com`), Schrift Pretendard via CDN. Sprache der UI: Koreanisch
  (Doku, Kommentare und Regieanweisungen: Deutsch).

## Struktur

- `index.html` – Markup: Statusleiste (Uhr + Icons), Chat-Feed, Tabs (Chat / Wochenplan),
  Proactive-Takeover-Overlay, Home-Screen-Overlay (`#home-screen`)
- `style/main.css` – Design-Tokens (60-30-10), Glassmorphism, Animationen
- `style/home.css` – Home-Screen (Hintergrundbild, unsichtbare Klickbox, Zoom-Übergang, Home-Indikator)
- `js/app.js` – Logik: 17-Schritte-Storyboard (`STORY_STEPS`, aus JSON geladen), Wochenpläne, Rendering.
  Startet NICHT mehr selbst (kein `DOMContentLoaded`-Auto-Start).
- `js/island.js` – Dynamic-Island-Overlay (Alerts + Live-Timer)
- `js/lottie/logo-reveal.json` – Lottie-Animation (weißes Logo, 30 fps), läuft beim ersten Öffnen einmal auf Orange (`#splash`)
- `js/keys.js` – Pfeiltasten: → weiter (bestätigt auch offenen Alarm), ← einen Schritt zurück (`goBackStoryStep` / `jumpToStep` in app.js)
- `js/home.js` – Einstieg: Klick auf Didida-Icon öffnet die App, Home-Indikator führt zurück
- `js/menu.js` – ⋮-Kapitelmenü oben rechts (iOS-Popover): Kapitel 1 → `resetStory()`, Kapitel 2/3 → `jumpToChapter(n)`
- `js/json/story.json` – die 17 Storyboard-Schritte (vormals `STORY_STEPS` in app.js), von `app.js` per `fetch` geladen
  (Promise `storyReady`); Inhalte/Texte hier bearbeiten. Kommentare sind in JSON nicht möglich.
- `img/Bezel.png` – iPhone-Rahmen (450x920, transparent, inkl. Dynamic Island), liegt per `.device-bezel`
  (z-index 200, `pointer-events:none`) über allem; Bildschirm = `.iphone-frame` in der Aussparung
  (x 24..426, y 23..897). `.device` wird per `zoom` (`fitDevice()` in `js/home.js`) ans Fenster angepasst.
  Darüber liegt `#island` (z-index 210, exakt auf der Bezel-Insel, Ruhezustand unsichtbar) – gesteuert von `js/island.js`:
  `showIslandAlert(text, priority)` (kurzer Alert; `step.diText`/`diPriority` aus story.json, außer „디디다 · …"-Füllern).
  Die Insel zeigt immer nur EINE Info: kommen mehrere kurz hintereinander, gewinnt die höchste `diPriority` (Gleichstand: neueste),
  `setIslandLive(text)` (Live-Anzeige, z. B. 20-Min.-Spaziertimer ab 16:30), `resetIsland()`.
- `img/Status bar - iPhone.png` – weißes Statusbar-Bild (402x62); nur der Icon-Ausschnitt (Signal/WLAN/Akku) wird
  per `.status-icons` (dunkel gefärbt) genutzt. Die Uhrzeit bleibt Text (`#ios-clock`), da die Demo sie pro Schritt setzt.
- `img/home.png` – Home-Screen-Hintergrund (Kopie von `sample-imgs/Ex Home.png`, inkl. Gerätrahmen,
  der per `background-size/position` abgeschnitten wird)
- `sample-imgs/` – lokale Beispiele, per .gitignore NICHT in git (alles, was die App braucht, nach `img/` kopieren)
- `didida_doku.md` – Projektdokumentation (Vision, Persona, Storyboard, CI/Design-Specs)

## Ablauf / Einstieg

- Seite startet auf dem Home-Screen (Bild + unsichtbarer Button `#didida-launcher` über dem orangen Icon).
- Erster Klick auf das Icon: Zoom-Animation vom Icon aus, dann Logo-Reveal (`#splash`, Lottie Frame 0–60, einmal, kein Loop),
  danach `resetStory()` und Splash blendet aus. Fällt Lottie/CDN aus, startet die Story direkt.
- Home-Indikator in der App (`#home-indicator-btn`) → zurück zum Home-Screen; App-Zustand bleibt erhalten,
  erneutes Öffnen setzt am letzten Schritt fort (kein erneutes `resetStory()`).
- Zurücksetzen: ⋮-Menü → Kapitel 1 (ruft `resetStory()`). Den separaten „초기화"-Button gibt es nicht mehr.

## App-Logik (js/app.js)

- Globaler Zustand: `currentStepIndex`, `isDocsScanned`, `isRescheduled` (Schritt 12), `isFiftyTenMode` (Schritt 17)
- Schritt-Typen: `didi-chat`, `user-chat`, `scan-card`, `didi-reschedule`, `proactive-takeover`, `closing-dialogue`
- Proaktive Vollbild-Takeovers (`디디 먼저 알림`): Schritte 10 (08:10), 13 (13:30), 14 (16:30),
  15 (18:20), 16 (22:30); bleiben danach als anklickbare Karten im Chat und sind wieder öffnbar
- Takeover-Layouts: Standard = klassisch (`bodyHtml`). Der Morgen-Alarm (Schritt 10) nutzt `takeover.layout: "alert"` (iOS-Alert-Stil:
  Zurück-Button, Titel oben links, Notizen groß in der Mitte, scrollbare Timetable mit 3,5 sichtbaren Zeilen,
  Primary-Button) → `renderAlertTakeover()`, Container `#takeover-alert`, Styles `.alert-*` in `style/main.css`.
- Auto-Advance (`scheduleAutoAdvance`, `AUTO_ADVANCE_DELAY_MS = 500`): Didis Nachrichten laufen alle 0,5 s von selbst nach.
  Gewartet wird nur bei Jiwoo-Nachrichten, Vollbild-Alarmen und dem Scan (Schritt 2). Entscheidend ist der
  `nextRoleHint` des aktuellen Schritts: „디디 응답/질문" = automatisch, „지우…"/„디디 먼저 알림" = Klick nötig.
- Kapitel: 1 „일요일 온보딩", 2 „월요일 낮·조정", 3 „오후·저녁 회고" (Auswahl über das ⋮-Menü im Header; die früheren Quick-Jump-Pills und der Reset-Button sind entfernt)
- Wichtige Funktionen: `advanceStoryStep`, `jumpToChapter`, `renderStep`, `appendStepToChatFeed`,
  `openProactiveTakeover`, `switchMainTab`, `renderWeeklyTimeline`, `resetStory`
- Daten: `BASE_WEEKLY_SCHEDULES`, `FIFTY_TEN_AFTERNOONS`, `WEEKDAY_DATES`
- Sync Chat → Wochenplan: nach Schritt 12 wandert `21:00 오답 복습` von Mo auf Mi (Badge „월요일에서 이월됨");
  nach Schritt 17 gilt für Di–Fr nachmittags 50 Min. Lernen + 10 Min. Pause

## Design-Tokens (60-30-10)

- 60 % Weiß `#FFFFFF`, `#F8F9FA`, Linien `#ECEEF0`; 30 % Anthrazit `#18191B`, `#232528` (User-Bubble),
  `#686D76`, `#A6ACB5`; 10 % Pastell-Orange `#FF9E6D` (Hover `#F28852`, Tint `#FFF3EC`)
- Schrift Pretendard, Zahlen/Timer mit `tabular-nums`

## Konventionen

- Arbeitsbranch: `V1`. Skripte nur in `js/`, Styles nur in `style/`, keine Inline-Blöcke in index.html.
- Kein Build-Tool einführen, solange nicht abgesprochen.
