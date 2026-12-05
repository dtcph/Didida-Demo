/* ========================================================================
       디디다 (Didi Da) – 17-Step Chronological Storyboard & Smart Calendar State
       ======================================================================== */

let currentStepIndex = 0; // 0..16
let isDocsScanned = false;
let isRescheduled = false; // Triggered at Step 12 (index 11)
let isFiftyTenMode = false; // Triggered at Step 17 (index 16)
let activeTakeoverStepIndex = null;
let selectedWeekday = "월";
let walkInterval = null;
let walkSeconds = 1198; // 19:58

// ------------------------------------------------------------------------
// Exact 17 Chronological Storyboard Messages
// ------------------------------------------------------------------------
// Storyboard (17 Schritte) liegt in js/json/story.json und wird beim Start geladen.
// Hinweis: fetch() funktioniert nur über einen lokalen Server (Live Server / python3 -m http.server),
// nicht per Doppelklick (file://).
let STORY_STEPS = [];
const storyReady = fetch("js/json/story.json")
  .then((r) => {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  })
  .then((data) => {
    STORY_STEPS = data;
  })
  .catch((err) => {
    console.error("story.json konnte nicht geladen werden:", err);
    const msg = document.createElement("div");
    msg.style.cssText =
      "position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:9999;max-width:420px;padding:12px 16px;border-radius:12px;background:#18191B;color:#fff;font:600 13px/1.5 Pretendard,sans-serif;text-align:center";
    msg.innerHTML =
      "Storyboard (js/json/story.json) konnte nicht geladen werden.<br/>Bitte die Seite über einen lokalen Server öffnen (z. B. Live Server).";
    document.addEventListener("DOMContentLoaded", () =>
      document.body.appendChild(msg),
    );
    if (document.body) document.body.appendChild(msg);
    throw err;
  });

// ------------------------------------------------------------------------
// Realistic 7-Day Weekly Schedules (월 ~ 일)
// Includes Base Mode + 50-Min Focus / 10-Min Break Afternoon Mode (화~금)
// ------------------------------------------------------------------------
const BASE_WEEKLY_SCHEDULES = {
  월: [
    { time: "09:30", title: "수학 인강 13~14강", tag: "오전 집중" },
    {
      time: "10:30",
      title: "수학 기출 15문제 (13문제 완료)",
      tag: "2문제 내일 이월",
    },
    { time: "13:30", title: "국어 문학 1강", tag: "점심 복귀" },
    { time: "15:00", title: "영어 어휘 + 독해 2지문", tag: "오후 학습" },
    {
      time: "16:30",
      title: "산책 휴식 20분 🎧",
      tag: "리프레시",
      isBreak: true,
    },
    {
      time: "17:00",
      title: "국어 비문학 3지문",
      rescheduledTitle: "국어 비문학 2지문",
      tag: "2지문으로 조정됨",
      isRescheduledTarget: true,
    },
    {
      time: "21:00",
      title: "오늘 오답 복습",
      tag: "수요일로 이월됨",
      isMovedAway: true,
    },
  ],
  화: [
    {
      time: "09:30",
      title: "남은 수학 기출 2문제 (첫 시작)",
      tag: "어제 이월",
      isAccent: true,
    },
    { time: "10:30", title: "수학 미적분 인강 15~16강", tag: "오전 수학" },
    { time: "14:00", title: "국어 비문학 3지문", tag: "오후 집중" },
    {
      time: "16:30",
      title: "산책 휴식 20분 🎧",
      tag: "리프레시",
      isBreak: true,
    },
    {
      time: "19:00",
      title: "영어 단과 학원 (고정 일정)",
      tag: "사진 스캔 반영",
      isAccent: true,
    },
    { time: "21:30", title: "영어 학원 복습 20분", tag: "마무리" },
  ],
  수: [
    { time: "09:30", title: "수학 미적분 기출 15문제", tag: "오전 집중" },
    { time: "11:00", title: "국어 문학 2강", tag: "오전 학습" },
    { time: "14:00", title: "영어 독해 3지문", tag: "오후 집중" },
    {
      time: "16:30",
      title: "산책 휴식 20분 🎧",
      tag: "리프레시",
      isBreak: true,
    },
    { time: "17:30", title: "국어 비문학 3지문", tag: "실전 독해" },
    {
      time: "21:00",
      title: "오답 복습 (월요일에서 이월됨)",
      tag: "월요일에서 이월됨",
      isCarryOverItem: true,
    },
  ],
  목: [
    { time: "09:30", title: "수학 인강 17~18강", tag: "오전 수학" },
    { time: "11:00", title: "미적분 약점 유형 10문제", tag: "맞춤 보강" },
    { time: "14:00", title: "국어 비문학 3지문", tag: "오후 집중" },
    {
      time: "16:30",
      title: "산책 휴식 20분 🎧",
      tag: "리프레시",
      isBreak: true,
    },
    {
      time: "19:00",
      title: "영어 단과 학원 (고정 일정)",
      tag: "사진 스캔 반영",
      isAccent: true,
    },
    { time: "21:30", title: "오늘 핵심 요약 15분", tag: "마무리" },
  ],
  금: [
    { time: "09:30", title: "수학 실전 하프 모의고사", tag: "주간 점검" },
    { time: "11:00", title: "수학 오답 집중 복습", tag: "약점 보완" },
    { time: "14:00", title: "국어 문학 + 비문학 세트", tag: "실전 감각" },
    { time: "16:30", title: "영어 주간 어휘 테스트", tag: "암기 점검" },
    {
      time: "19:30",
      title: "친구들과 저녁 약속 🍝",
      tag: "주말 리프레시",
      isSocial: true,
    },
  ],
  토: [
    { time: "10:00", title: "주간 누적 오답 총정리", tag: "오전 독서실" },
    { time: "11:30", title: "수학 인강 19~20강", tag: "진도 보충" },
    { time: "14:00", title: "영어 듣기 + 독해 실전 2지문", tag: "감각 유지" },
    {
      time: "16:30",
      title: "영화 관람 · 리프레시 데이 🎬",
      tag: "컨디션 회복",
      isSocial: true,
    },
    {
      time: "20:00",
      title: "가벼운 산책 및 휴식",
      tag: "번아웃 방지",
      isBreak: true,
    },
  ],
  일: [
    { time: "10:30", title: "한 주 미완료 과제 보충", tag: "유연 조정" },
    { time: "14:00", title: "독서실 주간 미니 모의 점검", tag: "독서실 일정" },
    {
      time: "17:00",
      title: "다음 주 학습 목표 브리핑",
      tag: "디디 상담",
      isAccent: true,
    },
    {
      time: "20:00",
      title: "자유 휴식 및 다음 주 준비",
      tag: "마무리",
      isBreak: true,
    },
  ],
};

// Afternoon 50-Min Study + 10-Min Break Schedules for Tue-Fri (Activated at Step 17)
const FIFTY_TEN_AFTERNOONS = {
  화: [
    {
      time: "09:30",
      title: "남은 수학 기출 2문제 (첫 시작)",
      tag: "어제 이월",
      isAccent: true,
    },
    { time: "10:30", title: "수학 미적분 인강 15~16강", tag: "오전 수학" },
    { time: "14:00", title: "국어 비문학 집중 (50분)", tag: "50분 집중" },
    {
      time: "14:50",
      title: "짧은 휴식 & 스트레칭 (10분)",
      tag: "10분 휴식",
      isBreak: true,
    },
    { time: "15:00", title: "영어 독해 훈련 (50분)", tag: "50분 집중" },
    {
      time: "15:50",
      title: "짧은 휴식 & 환기 (10분)",
      tag: "10분 휴식",
      isBreak: true,
    },
    { time: "16:00", title: "어휘 암기 & 예습 (50분)", tag: "50분 집중" },
    {
      time: "19:00",
      title: "영어 단과 학원 (고정 일정)",
      tag: "사진 스캔 반영",
      isAccent: true,
    },
  ],
  수: [
    { time: "09:30", title: "수학 미적분 기출 15문제", tag: "오전 집중" },
    { time: "14:00", title: "국어 문학 2강 (50분)", tag: "50분 집중" },
    {
      time: "14:50",
      title: "짧은 휴식 & 물 마시기 (10분)",
      tag: "10분 휴식",
      isBreak: true,
    },
    { time: "15:00", title: "영어 독해 3지문 (50분)", tag: "50분 집중" },
    {
      time: "15:50",
      title: "짧은 휴식 & 산책 (10분)",
      tag: "10분 휴식",
      isBreak: true,
    },
    { time: "16:00", title: "국어 비문학 3지문 (50분)", tag: "50분 집중" },
    {
      time: "21:00",
      title: "오답 복습 (월요일에서 이월됨)",
      tag: "월요일에서 이월됨",
      isCarryOverItem: true,
    },
  ],
  목: [
    { time: "09:30", title: "수학 인강 17~18강", tag: "오전 수학" },
    { time: "14:00", title: "미적분 약점 유형 (50분)", tag: "50분 집중" },
    {
      time: "14:50",
      title: "짧은 휴식 & 눈 휴식 (10분)",
      tag: "10분 휴식",
      isBreak: true,
    },
    { time: "15:00", title: "국어 비문학 3지문 (50분)", tag: "50분 집중" },
    {
      time: "15:50",
      title: "짧은 휴식 & 음악 감상 (10분)",
      tag: "10분 휴식",
      isBreak: true,
    },
    { time: "16:00", title: "학원 과제 사전 점검 (50분)", tag: "50분 집중" },
    {
      time: "19:00",
      title: "영어 단과 학원 (고정 일정)",
      tag: "사진 스캔 반영",
      isAccent: true,
    },
  ],
  금: [
    { time: "09:30", title: "수학 실전 하프 모의고사", tag: "주간 점검" },
    { time: "14:00", title: "국어 문학+비문학 세트 (50분)", tag: "50분 집중" },
    {
      time: "14:50",
      title: "짧은 휴식 & 스트레칭 (10분)",
      tag: "10분 휴식",
      isBreak: true,
    },
    { time: "15:00", title: "영어 주간 어휘 테스트 (50분)", tag: "50분 집중" },
    {
      time: "15:50",
      title: "짧은 휴식 & 정리 (10분)",
      tag: "10분 휴식",
      isBreak: true,
    },
    { time: "16:00", title: "주간 오답 아카이빙 (50분)", tag: "50분 집중" },
    {
      time: "19:30",
      title: "친구들과 저녁 약속 🍝",
      tag: "주말 리프레시",
      isSocial: true,
    },
  ],
};

const WEEKDAY_DATES = {
  월: "12/7",
  화: "12/8",
  수: "12/9",
  목: "12/10",
  금: "12/11",
  토: "12/12",
  일: "12/13",
};

// ------------------------------------------------------------------------
// Initialization
// ------------------------------------------------------------------------
// Kein Auto-Start mehr: die Demo wird von js/home.js (Klick auf das Didida-Icon)
// über resetStory() gestartet.

// ------------------------------------------------------------------------
// Step-by-Step Storyboard Chat Engine
// ------------------------------------------------------------------------
// Didis Nachrichten laufen automatisch im Abstand von 0,5 s nach. Gewartet wird nur, wenn
// Eingabe nötig ist: Jiwoo sendet (nextRoleHint „지우…"), Vollbild-Alarm („디디 먼저 알림")
// oder Dokument-Scan (Schritt 2).
const AUTO_ADVANCE_DELAY_MS = 500;
let autoAdvanceTimer = null;

function cancelAutoAdvance() {
  if (autoAdvanceTimer) {
    clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = null;
  }
}

function scheduleAutoAdvance(idx) {
  cancelAutoAdvance();
  const step = STORY_STEPS[idx];
  if (!step || step.isFinalStep) return;
  if (step.type === "scan-card" && !isDocsScanned) return;
  if (step.type === "proactive-takeover") return;
  const hint = step.nextRoleHint || "";
  if (!hint.startsWith("디디 응답") && !hint.startsWith("디디 질문")) return;

  autoAdvanceTimer = setTimeout(() => {
    autoAdvanceTimer = null;
    if (currentStepIndex === idx) advanceStoryStep();
  }, AUTO_ADVANCE_DELAY_MS);
}

function resetStory() {
  cancelAutoAdvance();
  currentStepIndex = 0;
  isDocsScanned = false;
  isRescheduled = false;
  isFiftyTenMode = false;
  activeTakeoverStepIndex = null;

  if (walkInterval) {
    clearInterval(walkInterval);
    walkInterval = null;
  }
  walkSeconds = 1198;
  resetIsland();

  document.getElementById("proactive-overlay").classList.add("hidden");
  document.getElementById("schedule-tab-dot").classList.add("hidden");
  document.getElementById("chat-feed").innerHTML = "";

  renderStep(0, false);
  renderWeekdayPills();
  renderWeeklyTimeline();
}

function advanceStoryStep() {
  cancelAutoAdvance();
  const currentStep = STORY_STEPS[currentStepIndex];

  // If final step completed, open Weekly Schedule tab on Tuesday ('화') to showcase 50/10 breaks
  if (currentStep && currentStep.isFinalStep) {
    selectedWeekday = "화";
    switchMainTab("schedule");
    return;
  }

  // If on Step 2 (scan card) and not scanned yet, run scan animation first
  if (currentStep && currentStep.type === "scan-card" && !isDocsScanned) {
    triggerDocumentScan();
    return;
  }

  if (currentStepIndex < STORY_STEPS.length - 1) {
    stopWalkCountdown(); // Story geht weiter → Spazier-Timer endet
    currentStepIndex += 1;
    renderStep(currentStepIndex, false);
  }
}

function jumpToChapter(chapterNum) {
  const targetIdx = STORY_STEPS.findIndex((s) => s.chapter === chapterNum);
  if (targetIdx === -1) return;
  jumpToStep(targetIdx);
}

// Baut den Chat bis zum Zielschritt neu auf (frühere Schritte sofort, Zielschritt animiert).
// stayHere: kein automatisches Weiterlaufen (für „Zurück", sonst würde Didi sofort wieder vorlaufen).
function jumpToStep(targetIdx, stayHere = false) {
  cancelAutoAdvance();
  stopWalkCountdown();
  resetIsland();
  if (targetIdx < 0 || targetIdx >= STORY_STEPS.length) return;

  isDocsScanned = targetIdx > 1;
  isRescheduled = targetIdx >= 11;
  isFiftyTenMode = targetIdx >= 16;
  activeTakeoverStepIndex = null;
  document.getElementById("proactive-overlay").classList.add("hidden");

  const feed = document.getElementById("chat-feed");
  feed.innerHTML = "";

  for (let i = 0; i < targetIdx; i++) {
    appendStepToChatFeed(i, true);
  }

  currentStepIndex = targetIdx;
  renderStep(targetIdx, false);
  if (stayHere) cancelAutoAdvance();

  document
    .getElementById("schedule-tab-dot")
    .classList.toggle("hidden", !(isRescheduled || isFiftyTenMode));
  renderWeekdayPills();
  renderWeeklyTimeline();
}

// Einen Schritt zurück (Pfeiltaste ←)
function goBackStoryStep() {
  if (currentStepIndex > 0) jumpToStep(currentStepIndex - 1, true);
}

// Typewriter-Effekt in der Eingabeleiste: Jiwoos nächste Nachricht wird "getippt" (nicht beim Senden)
const TYPEWRITER_DELAY_MS = 35;
let typewriterTimer = null;

function typePreviewText(text, instant) {
  const input = document.getElementById("chat-preview-input");
  if (typewriterTimer) {
    clearTimeout(typewriterTimer);
    typewriterTimer = null;
  }
  input.value = "";
  if (!text) return;
  if (instant) {
    input.value = text;
    return;
  }
  const chars = Array.from(text); // Emojis bleiben ganz
  let i = 0;
  const tick = () => {
    i += 1;
    input.value = chars.slice(0, i).join("");
    typewriterTimer =
      i < chars.length ? setTimeout(tick, TYPEWRITER_DELAY_MS) : null;
  };
  typewriterTimer = setTimeout(tick, 250);
}

function renderStep(idx, instant) {
  const step = STORY_STEPS[idx];
  if (!step) return;

  // Update Top Chrome & Chapter Pills
  document.getElementById("ios-clock").textContent = step.clock;
  const dayPill = document.getElementById("nav-day-pill"); // aktuell ausgeblendet
  if (dayPill) dayPill.textContent = step.dayPill;
  // Dynamic Island: kurzer Alert, wenn Didi sich etwas merkt / etwas passiert (Füll-Texte „디디다 · …" ausgenommen)
  if (!instant && step.diText && !step.diText.startsWith("디디다 ·")) {
    showIslandAlert(step.diText, step.diPriority || 0);
  }
  updateChapterPillUI(step.chapter);

  // Update iOS Chat Composer Preview Input
  document.getElementById("step-progress-text").textContent =
    `메시지 ${step.num} / ${STORY_STEPS.length}`;
  // Vorschau nur, wenn als Nächstes Jiwoo (지우) etwas sendet; bei Didi-Nachrichten bleibt die Leiste leer
  const nextIsJiwoo = (step.nextRoleHint || "").startsWith("지우");
  typePreviewText(nextIsJiwoo ? step.nextPreview : "", instant);

  // Trigger Reschedule State at Step 12 (idx 11)
  if (step.type === "didi-reschedule") {
    isRescheduled = true;
    document.getElementById("schedule-tab-dot").classList.remove("hidden");
    renderWeekdayPills();
    renderWeeklyTimeline();
  }

  // Trigger 50/10 Afternoon Mode at Step 17 (idx 16)
  if (step.type === "closing-dialogue") {
    isFiftyTenMode = true;
    document.getElementById("schedule-tab-dot").classList.remove("hidden");
    renderWeekdayPills();
    renderWeeklyTimeline();
  }

  // Proactive Takeover vs Normal Chat Bubble
  if (step.type === "proactive-takeover") {
    openProactiveTakeover(idx, false);
  } else {
    appendStepToChatFeed(idx, instant);
  }

  if (!instant) scheduleAutoAdvance(idx);
}

function updateChapterPillUI(activeChapter) {
  // Aktives Kapitel im ⋮-Menü markieren (Häkchen)
  document.querySelectorAll(".chapter-menu-item").forEach((el) => {
    el.classList.toggle(
      "is-active",
      Number(el.dataset.chapter) === activeChapter,
    );
  });
}

// ------------------------------------------------------------------------
// Full-Screen Proactive Alarm Overlay (Opens initially & on Chat Card Tap)
// ------------------------------------------------------------------------
function openProactiveTakeover(stepIdx, isReplay) {
  const step = STORY_STEPS[stepIdx];
  if (!step || step.type !== "proactive-takeover") return;

  activeTakeoverStepIndex = stepIdx;
  const t = step.takeover;
  const overlay = document.getElementById("proactive-overlay");

  document.getElementById("takeover-badge").textContent = t.badge;
  document.getElementById("takeover-icon").textContent = t.icon;
  document.getElementById("takeover-time-big").textContent = t.time;
  document.getElementById("takeover-title").textContent = t.title;
  document.getElementById("takeover-body").innerHTML = t.bodyHtml || "";

  // Alert-Layout (nur für Takeovers mit layout: "alert") ersetzt die klassische Aufteilung
  overlay.classList.toggle("alert-mode", t.layout === "alert");
  if (t.layout === "alert") renderAlertTakeover(t, isReplay);

  const actionsEl = document.getElementById("takeover-actions");
  actionsEl.innerHTML = `
        <button onclick="dismissProactiveTakeover(false, ${isReplay})" class="ios-btn w-full py-3.5 px-5 rounded-[18px] bg-[#FF9E6D] hover:bg-[#F28852] text-[#18191B] font-bold text-[14.5px] shadow-sm flex items-center justify-center">
          ${isReplay ? "확인" : t.primaryBtn}
        </button>
        ${takeoverCancelButton(t, isReplay)}
      `;

  overlay.classList.remove("hidden");
  clearIslandAlerts(); // Vollbild-Alarm: keine Insel-Alerts
}

// Dritter Button unter dem Call-to-Action: „취소" löst in der Demo dasselbe aus wie der Haupt-Button.
// Hat der Alarm ein secondaryBtn (16:30 „미루기"), ersetzt dieses das „취소" und schiebt den Alarm auf.
function takeoverCancelButton(t, isReplay) {
  if (!isReplay && t.secondaryBtn) {
    return `<button type="button" onclick="dismissProactiveTakeover(true, false)" class="takeover-cancel ios-btn">${t.secondaryBtn}</button>`;
  }
  return `<button type="button" onclick="dismissProactiveTakeover(false, ${isReplay})" class="takeover-cancel ios-btn">취소</button>`;
}

function renderAlertTakeover(t, isReplay) {
  const rows = t.timetable
    .map(
      (r) => `
        <div class="alert-row">
          <span class="alert-row-time">${r.time}</span>
          <span class="alert-row-title">${r.title}</span>
        </div>`,
    )
    .join("");
  const notes = t.notes.map((n) => `<p class="alert-note">${n}</p>`).join("");

  document.getElementById("takeover-alert").innerHTML = `
    <button onclick="dismissProactiveTakeover(false, ${isReplay})" class="alert-back ios-btn" aria-label="뒤로">
      <svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 5l-7 7 7 7"/>
      </svg>
    </button>
    <h2 class="alert-title">${t.title}</h2>
    <p class="alert-subtitle">${t.badge}</p>

    <div class="alert-center">
      <div class="alert-icon">${t.alertIcon || t.icon}</div>
      <p class="alert-notes-title">${t.notesTitle}</p>
      ${notes}
      <p class="alert-note alert-note-strong">${t.notesHighlight || ""}</p>
    </div>

    <div class="alert-timetable-label">${t.timetableTitle}</div>
    <div class="alert-timetable ios-scroll">${rows}</div>

    <button onclick="dismissProactiveTakeover(false, ${isReplay})" class="alert-primary ios-btn">
      ${isReplay ? "확인" : t.primaryBtn}
    </button>
    ${takeoverCancelButton(t, isReplay)}
  `;
}

function dismissProactiveTakeover(wasSnoozed, isReplay) {
  const stepIdx = activeTakeoverStepIndex;
  document.getElementById("proactive-overlay").classList.add("hidden");
  activeTakeoverStepIndex = null;

  // If this was just a replay tap from chat, do not duplicate messages
  if (isReplay || stepIdx === null) return;

  const step = STORY_STEPS[stepIdx];
  const t = step.takeover;

  // Persist clickable '디디 먼저 알림' card into the Chat Feed
  appendStepToChatFeed(stepIdx, false, wasSnoozed);

  // Optional automatic user confirmation bubble
  if (t.userReplyAfterDismiss) {
    appendUserBubble(t.userReplyAfterDismiss, step.clock, false);
  }

  // Start 20:00 Walk Countdown on Step 14
  if (t.startWalkTimer && !wasSnoozed) {
    startWalkCountdown();
  }
}

// ------------------------------------------------------------------------
// Append Messages to Chat Feed (With Re-Openable Proactive Alarm Cards)
// ------------------------------------------------------------------------
function appendStepToChatFeed(stepIdx, instant, wasSnoozed = false) {
  const step = STORY_STEPS[stepIdx];
  const feed = document.getElementById("chat-feed");
  const animClass = instant ? "" : "animate-in";

  if (step.divider) {
    const divEl = document.createElement("div");
    divEl.className = `text-center pt-1 ${animClass}`;
    divEl.innerHTML = `
          <span class="inline-block px-3 py-1 rounded-full bg-[#F8F9FA] border border-[#ECEEF0] text-[10.5px] font-medium text-[#686D76] tabular-nums">
            ${step.divider}
          </span>
        `;
    feed.appendChild(divEl);
  }

  if (step.type === "didi-chat" || step.type === "didi-reschedule") {
    const row = document.createElement("div");
    row.className = `flex items-start gap-2.5 ${animClass}`;
    const cardStyle =
      step.type === "didi-reschedule" ? "ios-glass-accent" : "ios-glass-card";
    row.innerHTML = `
          <div class="w-7 h-7 rounded-full bg-[#FF9E6D] flex items-center justify-center shrink-0 mt-0.5"><img src="img/Logo.svg" alt="디디다" class="didi-logo w-[13px]" /></div>
          <div class="${cardStyle} rounded-[18px] rounded-tl-[4px] px-3.5 py-2.5 max-w-[84%] space-y-1.5">
            <p class="text-[13.5px] leading-[1.52] text-[#18191B]">${step.text}</p>
            ${
              step.type === "didi-reschedule"
                ? `
              <div class="pt-0.5 flex flex-wrap gap-1.5">
                <span class="px-2 py-0.5 rounded-full bg-white text-[10px] font-bold text-[#18191B] border border-[#FF9E6D]/50">비문학 3→2지문 축소</span>
                <span class="px-2 py-0.5 rounded-full bg-white text-[10px] font-bold text-[#18191B] border border-[#FF9E6D]/50">오답 복습 → 수요일 이월</span>
              </div>
            `
                : ""
            }
            <span class="block text-[10px] text-[#686D76] tabular-nums">${step.clock}</span>
          </div>
        `;
    feed.appendChild(row);
  } else if (step.type === "user-chat") {
    appendUserBubble(step.text, step.clock, instant);
  } else if (step.type === "scan-card") {
    const scannedState = instant || isDocsScanned;
    const card = document.createElement("div");
    card.className = `ios-glass-card rounded-[20px] p-3.5 space-y-2 relative overflow-hidden ${animClass}`;
    card.innerHTML = `
          <div id="scan-beam-bar" class="hidden absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-transparent via-[#FF9E6D]/35 to-transparent pointer-events-none z-20"></div>
          <div class="flex items-center justify-between">
            <span class="text-[12px] font-bold text-[#18191B]">내 학습 자료 사진 (3장)</span>
            <span id="scan-card-status" class="text-[10.5px] font-semibold ${scannedState ? "text-[#18191B]" : "text-[#686D76]"}">
              ${scannedState ? "스캔 완료 ✓" : "업로드 준비됨"}
            </span>
          </div>
          <div class="space-y-1.5 text-[12px]">
            <div class="flex items-center justify-between p-2 rounded-[11px] bg-[#F8F9FA] border border-[#ECEEF0]">
              <span>📄 수학·국어 인강 커리큘럼 표</span>
              <span class="scan-doc-pill text-[10px] font-semibold ${scannedState ? "bg-[#FFF3EC] px-2 py-0.5 rounded-full text-[#18191B]" : "text-[#686D76]"}">${scannedState ? "32강 인식" : "대기"}</span>
            </div>
            <div class="flex items-center justify-between p-2 rounded-[11px] bg-[#F8F9FA] border border-[#ECEEF0]">
              <span>🏫 독서실 운영 시간 및 휴무일</span>
              <span class="scan-doc-pill text-[10px] font-semibold ${scannedState ? "bg-[#FFF3EC] px-2 py-0.5 rounded-full text-[#18191B]" : "text-[#686D76]"}">${scannedState ? "반영됨" : "대기"}</span>
            </div>
            <div class="flex items-center justify-between p-2 rounded-[11px] bg-[#F8F9FA] border border-[#ECEEF0]">
              <span>🗓️ 영어 단과 학원 시간표 (화·목 19:00)</span>
              <span class="scan-doc-pill text-[10px] font-semibold ${scannedState ? "bg-[#FFF3EC] px-2 py-0.5 rounded-full text-[#18191B]" : "text-[#686D76]"}">${scannedState ? "고정 등록" : "대기"}</span>
            </div>
          </div>
          ${
            !scannedState
              ? `
            <button id="inline-scan-btn" onclick="triggerDocumentScan()" class="ios-btn w-full py-2.5 rounded-[12px] bg-[#FF9E6D] text-[#18191B] font-bold text-[12.5px]">
              📸 스캔
            </button>
          `
              : ""
          }
        `;
    feed.appendChild(card);
  } else if (step.type === "proactive-takeover") {
    // Clickable Proactive Alarm Card in Chat History!
    const t = step.takeover;
    const row = document.createElement("div");
    row.className = `flex items-start gap-2.5 ${animClass}`;
    row.innerHTML = `
          <div class="w-7 h-7 rounded-full bg-[#FF9E6D] flex items-center justify-center shrink-0 mt-0.5"><img src="img/Logo.svg" alt="디디다" class="didi-logo w-[13px]" /></div>
          <div
            onclick="openProactiveTakeover(${stepIdx}, true)"
            role="button"
            tabindex="0"
            class="ios-btn ios-glass-accent rounded-[18px] rounded-tl-[4px] px-3.5 py-2.5 max-w-[85%] space-y-1.5 text-left"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="px-2 py-0.5 rounded-full bg-white text-[10px] font-bold text-[#18191B] border border-[#FF9E6D]/45">디디 먼저 알림</span>
              <span class="text-[10px] text-[#686D76] tabular-nums">${t.time}</span>
            </div>
            <p class="text-[13px] font-bold text-[#18191B]">${t.chatCardTitle}</p>
            <p class="text-[12.5px] leading-[1.5] text-[#18191B]">${t.chatCardText}</p>
            ${
              t.startWalkTimer && !wasSnoozed
                ? `
              <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#18191B] text-white text-[10.5px] font-semibold tabular-nums">
                <span class="w-1.5 h-1.5 rounded-full bg-[#FF9E6D]"></span>
                <span id="chat-walk-timer-text">산책 타이머 · 19:58 남음</span>
              </div>
            `
                : ""
            }
            <div class="pt-1 border-t border-[#FF9E6D]/25 flex items-center justify-between text-[10.5px] font-bold text-[#18191B]">
              <span>다시 보기 ↗</span>
            </div>
          </div>
        `;
    feed.appendChild(row);
  } else if (step.type === "closing-dialogue") {
    // Step 17: Jiwoo's reflection + Didi's 50/10 afternoon adjustment response
    appendUserBubble(step.userText, step.clock, instant);

    const row = document.createElement("div");
    row.className = `flex items-start gap-2.5 ${animClass}`;
    row.innerHTML = `
          <div class="w-7 h-7 rounded-full bg-[#FF9E6D] flex items-center justify-center shrink-0 mt-0.5"><img src="img/Logo.svg" alt="디디다" class="didi-logo w-[13px]" /></div>
          <div class="ios-glass-accent rounded-[18px] rounded-tl-[4px] px-3.5 py-2.5 max-w-[85%] space-y-1.5">
            <p class="text-[13.5px] leading-[1.52] text-[#18191B]">${step.didiText}</p>
            <div class="pt-0.5 flex flex-wrap gap-1.5">
              <span class="px-2 py-0.5 rounded-full bg-white text-[10px] font-bold text-[#18191B] border border-[#FF9E6D]/50">화~금 오후 · 50분 집중 + 10분 휴식 적용</span>
            </div>
            <span class="block text-[10px] text-[#686D76] tabular-nums">${step.clock}</span>
          </div>
        `;
    feed.appendChild(row);
  }

  scrollChatToBottom();
}

function appendUserBubble(text, clock, instant = false) {
  const feed = document.getElementById("chat-feed");
  const row = document.createElement("div");
  row.className = `flex justify-end ${instant ? "" : "animate-in"}`;
  row.innerHTML = `
        <div class="bg-[#232528] text-white rounded-[18px] rounded-tr-[4px] px-3.5 py-2.5 max-w-[82%] shadow-xs space-y-1">
          <p class="text-[13.5px] leading-[1.52]">${text}</p>
          <span class="block text-right text-[10px] text-white/60 tabular-nums">${clock}</span>
        </div>
      `;
  feed.appendChild(row);
  scrollChatToBottom();
}

function triggerDocumentScan() {
  if (isDocsScanned) return;
  isDocsScanned = true;

  const beam = document.getElementById("scan-beam-bar");
  const btn = document.getElementById("inline-scan-btn");
  const status = document.getElementById("scan-card-status");

  if (btn) {
    btn.disabled = true;
    btn.textContent = "자료 분석 중...";
  }
  if (beam) {
    beam.classList.remove("hidden");
    beam.classList.add("scan-beam");
  }

  setTimeout(() => {
    if (status) {
      status.textContent = "스캔 완료 ✓";
      status.classList.replace("text-[#686D76]", "text-[#18191B]");
    }
    const labels = ["32강 인식", "반영됨", "고정 등록"];
    document.querySelectorAll(".scan-doc-pill").forEach((pill, i) => {
      pill.textContent = labels[i] || "완료";
      pill.className =
        "scan-doc-pill text-[10px] font-semibold bg-[#FFF3EC] px-2 py-0.5 rounded-full text-[#18191B]";
    });
    if (btn) btn.remove();

    // Advance smoothly to Step 3 (Scan confirmation)
    currentStepIndex = 2;
    renderStep(2, false);
  }, 900);
}

function stopWalkCountdown() {
  if (walkInterval) {
    clearInterval(walkInterval);
    walkInterval = null;
  }
  setIslandLive(null);
}

function startWalkCountdown() {
  if (walkInterval) clearInterval(walkInterval);
  const tick = () => {
    const mins = String(Math.floor(walkSeconds / 60)).padStart(2, "0");
    const secs = String(walkSeconds % 60).padStart(2, "0");
    const chatTimerText = document.getElementById("chat-walk-timer-text");
    if (chatTimerText) {
      chatTimerText.textContent = `산책 타이머 · ${mins}:${secs} 남음`;
    }
    // Live-Anzeige in der Dynamic Island; bei 00:00 Abschluss-Alert
    if (walkSeconds > 0) {
      setIslandLive(`산책 휴식 · ${mins}:${secs}`);
    } else {
      setIslandLive(null);
      showIslandAlert("산책 휴식 종료 · 복귀할 시간!");
    }
  };
  tick();
  walkInterval = setInterval(() => {
    if (walkSeconds > 0) {
      walkSeconds -= 1;
      tick();
    }
  }, 1000);
}

function scrollChatToBottom() {
  const feed = document.getElementById("chat-feed");
  requestAnimationFrame(() => {
    feed.scrollTo({ top: feed.scrollHeight, behavior: "smooth" });
  });
}

// ------------------------------------------------------------------------
// Main Tab Switcher ('chat' vs 'schedule')
// ------------------------------------------------------------------------
function switchMainTab(tabName) {
  const chatView = document.getElementById("tab-view-chat");
  const schedView = document.getElementById("tab-view-schedule");
  const tabChat = document.getElementById("main-tab-chat");
  const tabSched = document.getElementById("main-tab-schedule");
  const iconChat = document.getElementById("main-tab-icon-chat");
  const iconSched = document.getElementById("main-tab-icon-schedule");

  if (tabName === "chat") {
    chatView.classList.remove("hidden");
    schedView.classList.add("hidden");

    tabChat.classList.replace("text-[#686D76]", "text-[#18191B]");
    tabChat
      .querySelector("span")
      .classList.replace("font-medium", "font-semibold");
    iconChat.classList.add("bg-[#FFF3EC]");

    tabSched.classList.replace("text-[#18191B]", "text-[#686D76]");
    tabSched
      .querySelector("span")
      .classList.replace("font-semibold", "font-medium");
    iconSched.classList.remove("bg-[#FFF3EC]");
  } else {
    chatView.classList.add("hidden");
    schedView.classList.remove("hidden");
    document.getElementById("schedule-tab-dot").classList.add("hidden");

    tabSched.classList.replace("text-[#686D76]", "text-[#18191B]");
    tabSched
      .querySelector("span")
      .classList.replace("font-medium", "font-semibold");
    iconSched.classList.add("bg-[#FFF3EC]");

    tabChat.classList.replace("text-[#18191B]", "text-[#686D76]");
    tabChat
      .querySelector("span")
      .classList.replace("font-semibold", "font-medium");
    iconChat.classList.remove("bg-[#FFF3EC]");

    renderWeekdayPills();
    renderWeeklyTimeline();
  }
}

// ------------------------------------------------------------------------
// TAB 2: Weekday Pills (월 ~ 일) & 5-Item Scrollable Timeline Box
// ------------------------------------------------------------------------
function renderWeekdayPills() {
  const days = ["월", "화", "수", "목", "금", "토", "일"];
  const container = document.getElementById("weekday-pills");
  container.innerHTML = "";

  days.forEach((day) => {
    const isSelected = day === selectedWeekday;
    const hasCarryDot = isRescheduled && (day === "월" || day === "수");
    const hasFiftyTenDot =
      isFiftyTenMode && ["화", "수", "목", "금"].includes(day);
    const showDot = hasCarryDot || hasFiftyTenDot;

    const btn = document.createElement("button");
    btn.onclick = () => {
      selectedWeekday = day;
      renderWeekdayPills();
      renderWeeklyTimeline();
    };

    btn.className = isSelected
      ? "ios-btn relative py-2 rounded-[14px] bg-[#FF9E6D] text-[#18191B] font-bold flex flex-col items-center justify-center shadow-2xs"
      : "ios-btn relative py-2 rounded-[14px] bg-[#F8F9FA] border border-[#ECEEF0] text-[#686D76] font-semibold flex flex-col items-center justify-center";

    btn.innerHTML = `
          <span class="text-[12.5px] leading-tight">${day}</span>
          <span class="text-[9.5px] tabular-nums ${isSelected ? "text-[#18191B]/80" : "text-[#A6ACB5]"} mt-0.5">${WEEKDAY_DATES[day]}</span>
          ${showDot ? `<span class="w-1.5 h-1.5 rounded-full ${isSelected ? "bg-[#18191B]" : "bg-[#FF9E6D]"} mt-0.5"></span>` : `<span class="w-1.5 h-1.5 mt-0.5"></span>`}
        `;
    container.appendChild(btn);
  });
}

function renderWeeklyTimeline() {
  // Pick 50/10 afternoon schedule for Tue-Fri once Step 17 is reached
  let rawItems = BASE_WEEKLY_SCHEDULES[selectedWeekday] || [];
  if (isFiftyTenMode && FIFTY_TEN_AFTERNOONS[selectedWeekday]) {
    rawItems = FIFTY_TEN_AFTERNOONS[selectedWeekday];
  }

  // Filter out Wednesday's carried-over review block until Step 12 triggers rescheduling
  const visibleItems = rawItems.filter(
    (item) => !(item.isCarryOverItem && !isRescheduled),
  );

  const box = document.getElementById("timeline-scroll-box");
  const heading = document.getElementById("schedule-day-heading");
  const modeBadge = document.getElementById("schedule-mode-badge");
  const fiftyTenBanner = document.getElementById("fifty-ten-banner");
  const scrollHint = document.getElementById("scroll-hint-label");

  heading.textContent = `${selectedWeekday}요일 일정 · ${visibleItems.length}개 항목`;
  scrollHint.textContent =
    visibleItems.length > 5
      ? `총 ${visibleItems.length}개 · 아래로 스크롤 ↕`
      : "전체 일정 표시 중";

  // Header Badge & 50/10 Banner State
  if (isFiftyTenMode) {
    fiftyTenBanner.classList.remove("hidden");
    modeBadge.textContent = "50/10 휴식 반영";
    modeBadge.className =
      "px-2.5 py-1 rounded-full bg-[#FF9E6D] text-[10.5px] font-bold text-[#18191B]";
  } else if (isRescheduled) {
    fiftyTenBanner.classList.add("hidden");
    modeBadge.textContent = "가족 식사 조정됨";
    modeBadge.className =
      "px-2.5 py-1 rounded-full bg-[#FFF3EC] border border-[#FF9E6D]/50 text-[10.5px] font-bold text-[#18191B]";
  } else {
    fiftyTenBanner.classList.add("hidden");
    modeBadge.textContent = "기본 루틴";
    modeBadge.className =
      "px-2.5 py-1 rounded-full bg-[#F8F9FA] border border-[#ECEEF0] text-[10.5px] font-semibold text-[#686D76]";
  }

  box.innerHTML = "";

  visibleItems.forEach((item) => {
    const row = document.createElement("div");

    let rowStyle = "bg-white border border-[#ECEEF0]";
    let titleStyle = "text-[13.5px] font-semibold text-[#18191B]";
    let timeStyle =
      "text-[12px] font-bold text-[#686D76] tabular-nums w-11 shrink-0";
    let displayTitle = item.title;
    let badgeHtml = item.tag
      ? `<span class="px-2 py-0.5 rounded-full bg-[#F8F9FA] text-[10px] font-medium text-[#686D76] shrink-0">${item.tag}</span>`
      : "";

    if (item.isBreak) {
      rowStyle = "bg-[#FFF3EC]/75 border border-[#FF9E6D]/35";
      badgeHtml = `<span class="px-2 py-0.5 rounded-full bg-white text-[10px] font-bold text-[#18191B] shrink-0">${item.tag}</span>`;
    }

    if (item.isSocial) {
      rowStyle = "bg-[#FFF3EC]/60 border border-[#FF9E6D]/40";
      badgeHtml = `<span class="px-2 py-0.5 rounded-full bg-[#FF9E6D]/30 text-[10px] font-bold text-[#18191B] shrink-0">${item.tag}</span>`;
    }

    if (item.isAccent) {
      badgeHtml = `<span class="px-2 py-0.5 rounded-full bg-[#FFF3EC] text-[10px] font-bold text-[#18191B] shrink-0">${item.tag}</span>`;
    }

    if (item.isRescheduledTarget && isRescheduled) {
      displayTitle = item.rescheduledTitle;
      rowStyle = "bg-[#FFF3EC]/65 border border-[#FF9E6D]/50";
      badgeHtml = `<span class="px-2 py-0.5 rounded-full bg-[#FF9E6D] text-[10px] font-bold text-[#18191B] shrink-0">${item.tag}</span>`;
    }

    if (item.isMovedAway && isRescheduled) {
      rowStyle = "bg-[#F8F9FA] border border-dashed border-[#FF9E6D]";
      timeStyle =
        "text-[12px] font-semibold text-[#A6ACB5] line-through tabular-nums w-11 shrink-0";
      titleStyle = "text-[13.5px] font-medium text-[#A6ACB5] line-through";
      badgeHtml = `<span class="px-2 py-0.5 rounded-full bg-[#FFF3EC] border border-[#FF9E6D]/50 text-[10px] font-bold text-[#18191B] shrink-0">수요일로 이월됨 →</span>`;
    }

    if (item.isCarryOverItem && isRescheduled) {
      rowStyle = "ios-glass-accent border border-[#FF9E6D]";
      badgeHtml = `<span class="px-2 py-0.5 rounded-full bg-[#FF9E6D] text-[10px] font-bold text-[#18191B] shrink-0">월요일에서 이월됨</span>`;
    }

    // Fixed height 66px so max 5 items are visible inside the 368px scroll box
    row.className = `${rowStyle} rounded-[16px] h-[66px] flex items-center justify-between gap-2 transition-all`;
    row.innerHTML = `
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="${timeStyle}">${item.time}</span>
            <p class="${titleStyle} truncate">${displayTitle}</p>
          </div>
          ${badgeHtml}
        `;
    box.appendChild(row);
  });
}
