# Didida-Demo (디디다 / Didi Da)

Interaktiver iOS-Prototyp (iPhone-16-Pro-Rahmen im Browser) für die Abschlusspräsentation
im Kurs "Design und Gründungsprojekt" (GKS Visual Design, 2. Semester 2026).
Didi ist ein KI-Pacemaker, der eine Schülerin (Jiwoo) beim Lernen begleitet.

## Stack
- Reines HTML/CSS/JS, kein Build, kein Framework. Öffnen per Browser (index.html).
- Tailwind via CDN (`cdn.tailwindcss.com`), Schrift Pretendard via CDN. Sprache der UI: Koreanisch.

## Struktur
- `index.html` – Markup: Statusleiste, Dynamic Island, Chat-Feed, Tabs (Chat / Wochenplan)
- `style/main.css` – Design-Tokens (60-30-10), Glassmorphism, Animationen
- `js/app.js` – Logik: 17-Schritte-Storyboard (`STORY_STEPS`), Wochenpläne, Rendering
- `js/json/` – für ausgelagerte Daten (aktuell leer)
- `img/` – Bilder/Videos für die App
- `sample-imgs/` – lokale Beispiele, per .gitignore NICHT in git

## App-Logik (js/app.js)
- Globaler Zustand: `currentStepIndex`, `isDocsScanned`, `isRescheduled` (Schritt 12), `isFiftyTenMode` (Schritt 17)
- Wichtige Funktionen: `advanceStoryStep`, `jumpToChapter`, `renderStep`, `appendStepToChatFeed`,
  `openProactiveTakeover`, `switchMainTab`, `renderWeeklyTimeline`
- Daten: `BASE_WEEKLY_SCHEDULES`, `FIFTY_TEN_AFTERNOONS`, `WEEKDAY_DATES`

## Konventionen
- Arbeitsbranch: `V1`. Skripte nur in `js/`, Styles nur in `style/`, keine Inline-Blöcke in index.html.
- Kein Build-Tool einführen, solange nicht abgesprochen.
