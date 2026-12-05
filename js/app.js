    /* ========================================================================
       디디다 (Didi Da) – 17-Step Chronological Storyboard & Smart Calendar State
       ======================================================================== */

    let currentStepIndex = 0; // 0..16
    let isDocsScanned = false;
    let isRescheduled = false;      // Triggered at Step 12 (index 11)
    let isFiftyTenMode = false;     // Triggered at Step 17 (index 16)
    let activeTakeoverStepIndex = null;
    let selectedWeekday = "월";
    let walkInterval = null;
    let walkSeconds = 1198; // 19:58

    // ------------------------------------------------------------------------
    // Exact 17 Chronological Storyboard Messages
    // ------------------------------------------------------------------------
    const STORY_STEPS = [
      // 1. Didi (22:05): Begrüßung & Frage nach Starthilfe
      {
        num: 1,
        chapter: 1,
        clock: "22:05",
        dayPill: "일요일 밤",
        diText: "디디다 · 첫 만남",
        type: "didi-chat",
        divider: "일요일 오후 10:05 · 첫 만남",
        text: "안녕, 난 <strong>디디</strong>야. 내일부터 너랑 하루를 같이 걸어갈게. 몇 가지만 물어봐도 될까?",
        nextPreview: "📸 학습 자료 3장 사진 업로드하기",
        nextRoleHint: "지우 행동 · 탭(↑)하여 사진 올리기"
      },
      // 2. Jiwoo: Interaktive Foto-Scan-Karte für 3 Unterlagen
      {
        num: 2,
        chapter: 1,
        clock: "22:06",
        dayPill: "일요일 밤",
        diText: "자료 3장 업로드됨",
        type: "scan-card",
        nextPreview: "디디의 자료 분석 결과 확인하기",
        nextRoleHint: "디디 응답 · 탭(↑)하여 계속"
      },
      // 3. Didi: Scan-Bestätigung (32 Mathe-Vorlesungen, Akademie Di & Do)
      {
        num: 3,
        chapter: 1,
        clock: "22:06",
        dayPill: "일요일 밤",
        diText: "32강 · 화/목 학원 인식 완료",
        type: "didi-chat",
        text: "<strong>수학 인강 32강</strong> 남았고, 학원은 <strong>화·목 19시</strong>네! 별도로 계획표 쓰지 않아도 내가 매일 루틴으로 쪼개둘게.",
        nextPreview: "목표 대학 & 취약 과목 질문 듣기",
        nextRoleHint: "디디 질문 · 탭(↑)하여 계속"
      },
      // 4. Didi (22:13): Frage nach Ziel-Uni & schwächstem Fach
      {
        num: 4,
        chapter: 1,
        clock: "22:13",
        dayPill: "일요일 밤",
        diText: "디디다 · 학습 진단",
        type: "didi-chat",
        text: "목표 대학이랑 지금 제일 걱정되는 과목이 뭐야?",
        nextPreview: "수학... 작년 수능 미적분에서 다 무너졌어.",
        nextRoleHint: "지우 메시지 · 탭(↑)하여 전송"
      },
      // 5. Jiwoo: Mathe / Analysis (미적분) im letzten Suneung verloren
      {
        num: 5,
        chapter: 1,
        clock: "22:14",
        dayPill: "일요일 밤",
        diText: "취약 과목: 수학(미적분)",
        type: "user-chat",
        text: "수학... 작년 수능 미적분에서 다 무너졌어.",
        nextPreview: "디디의 오전 시간표 배치 답변 보기",
        nextRoleHint: "디디 응답 · 탭(↑)하여 계속"
      },
      // 6. Didi: Legt Mathe auf den klaren Vormittag
      {
        num: 6,
        chapter: 1,
        clock: "22:14",
        dayPill: "일요일 밤",
        diText: "오전 골든타임 수학 배치",
        type: "didi-chat",
        text: "그럼 머리가 제일 맑은 <strong>오전에 수학</strong>을 배치할게. 집중력이 높을 때 미적분부터 잡아가자.",
        nextPreview: "기상 시간 & 핸드폰 습관 질문 듣기",
        nextRoleHint: "디디 질문 · 탭(↑)하여 계속"
      },
      // 7. Didi (22:18): Frage nach Aufstehzeit & Handy-Ablenkung
      {
        num: 7,
        chapter: 1,
        clock: "22:18",
        dayPill: "일요일 밤",
        diText: "디디다 · 습관 체크",
        type: "didi-chat",
        text: "보통 몇 시에 일어나? 공부하다 딴길로 샐 땐 주로 뭐 봐?",
        nextPreview: "8시쯤. 사실 시계만 보려다 쇼츠로 빠지게 돼.",
        nextRoleHint: "지우 메시지 · 탭(↑)하여 전송"
      },
      // 8. Jiwoo: 8 Uhr, landet beim Uhrzeit-Check bei Shorts
      {
        num: 8,
        chapter: 1,
        clock: "22:18",
        dayPill: "일요일 밤",
        diText: "기상 08:00 · 쇼츠 유혹 파악",
        type: "user-chat",
        text: "8시쯤. 사실 시계만 보려다 쇼츠로 빠지게 돼.",
        nextPreview: "디디의 공감 & 휴식 약속 보기",
        nextRoleHint: "디디 응답 · 탭(↑)하여 계속"
      },
      // 9. Didi: Keine Vorwürfe, plant Pausenende gemeinsam
      {
        num: 9,
        chapter: 1,
        clock: "22:19",
        dayPill: "일요일 밤",
        diText: "내일 08:10 알림 예약됨",
        type: "didi-chat",
        text: "솔직하게 말해줘서 고마워. 자책할 필요 없어! 대신 쉬는 시간마다 끝나는 시간을 같이 정하자.",
        nextPreview: "☀️ 월요일 08:10 아침 브리핑 알람 받기",
        nextRoleHint: "디디 먼저 알림 · 탭(↑)하여 실행"
      },
      // 10. FULLSCREEN ALARM (08:10): Morgenbriefing mit Tagesplan & Mikro-Checkliste
      {
        num: 10,
        chapter: 2,
        clock: "08:10",
        dayPill: "월요일 오전",
        diText: "08:10 아침 브리핑 도착",
        type: "proactive-takeover",
        divider: "월요일 오전 08:10 · 아침 브리핑",
        takeover: {
          badge: "디디 먼저 알림 · 08:10 아침 브리핑",
          icon: "☀️",
          time: "08:10",
          title: "좋은 아침이야, 지우야 ☀️",
          bodyHtml: `
            <div class="space-y-2.5 text-left">
              <div class="ios-glass-card rounded-[18px] p-3.5 space-y-1.5">
                <span class="text-[11px] font-bold text-[#686D76]">오늘의 학습 시간표</span>
                <div class="grid grid-cols-2 gap-x-2.5 gap-y-1 text-[11.5px] text-[#18191B] tabular-nums">
                  <span><strong>09:30</strong> 수학 인강 13~14강</span>
                  <span><strong>10:30</strong> 수학 기출 15문제</span>
                  <span><strong>13:30</strong> 국어 문학 1강</span>
                  <span><strong>15:00</strong> 영어 어휘+독해 2지문</span>
                  <span><strong>16:30</strong> 산책 휴식 20분</span>
                  <span><strong>17:00</strong> 국어 비문학 3지문</span>
                  <span class="col-span-2"><strong>21:00</strong> 오늘 오답 복습</span>
                </div>
              </div>
              <div class="ios-glass-accent rounded-[18px] p-3.5 space-y-1">
                <span class="text-[11px] font-bold text-[#18191B]">잊지 않기 & 아주 작은 첫 시작</span>
                <p class="text-[12px] text-[#18191B] leading-[1.45]">• 어제 남은 <strong>12강 복습 노트</strong>, 시작 전 10분만 먼저 하자!</p>
                <p class="text-[12px] text-[#18191B] leading-[1.45]">• 영어 단어장 <strong>독서실 사물함</strong>에 있는지 확인하기!</p>
                <p class="text-[12px] font-bold text-[#18191B] pt-0.5">👉 자리에 앉으면 노트부터 펼쳐보자.</p>
              </div>
            </div>
          `,
          primaryBtn: "브리핑 확인 & 일정 시작",
          chatCardTitle: "☀️ 08:10 아침 브리핑",
          chatCardText: "12강 복습 노트 10분 + 사물함 영어 단어장 확인! 자리에 앉으면 노트부터 펼쳐보자."
        },
        nextPreview: "디디야, 수학 기출 15문제 중에 13문제 풀었어!...",
        nextRoleHint: "지우 메시지 · 탭(↑)하여 전송"
      },
      // 11. Jiwoo (12:30): 13 von 15 Matheaufgaben fertig, geht essen + spontanes Familienessen um 19 Uhr
      {
        num: 11,
        chapter: 2,
        clock: "12:30",
        dayPill: "월요일 점심",
        diText: "독서실 오전 집중 완료",
        type: "user-chat",
        divider: "월요일 오후 12:30 · 점심 전 업데이트",
        text: "디디야, 수학 기출 15문제 중에 13문제 풀었어! 배고파서 밥 먹으러 갈래. 아, 오늘 7시에 갑자기 가족 저녁 식사가 생겼어.",
        nextPreview: "디디의 실시간 일정 조정 & 이월 보기",
        nextRoleHint: "디디 응답 · 탭(↑)하여 계속"
      },
      // 12. Didi: Lobt sie, kürzt 비문학 auf 2 Texte & verschiebt '21:00 오답 복습' auf Mittwoch
      {
        num: 12,
        chapter: 2,
        clock: "12:31",
        dayPill: "월요일 점심",
        diText: "오답 복습 → 수요일로 이월됨",
        type: "didi-reschedule",
        text: "13문제나 풀었네, 정말 잘했어! 저녁 식사 시간 고려해서 <strong>비문학은 2지문으로 줄이고</strong>, 오늘 <strong>오답 복습은 이틀 뒤(수요일)로 옮겨둘게</strong>. 맛있게 먹어!",
        nextPreview: "📚 13:30 점심 후 공부 복귀 알림 받기",
        nextRoleHint: "디디 먼저 알림 · 탭(↑)하여 실행"
      },
      // 13. FULLSCREEN ALARM (13:30): Erinnerung nach dem Essen an 국어 문학 1강
      {
        num: 13,
        chapter: 3,
        clock: "13:30",
        dayPill: "월요일 오후",
        diText: "13:30 공부 복귀 알림",
        type: "proactive-takeover",
        divider: "월요일 오후 13:30 · 점심 후 복귀",
        takeover: {
          badge: "디디 먼저 알림 · 13:30 점심 후 복귀",
          icon: "📚",
          time: "13:30",
          title: "점심 맛있게 먹었어?",
          bodyHtml: `
            <div class="ios-glass-card rounded-[22px] p-5 text-center space-y-2.5">
              <p class="text-[15.5px] leading-[1.55] text-[#18191B]">
                이제 슬슬 다시 공부할 시간이야.<br/>
                다음은 <strong>국어 문학 1강</strong>이야!
              </p>
              <span class="inline-block px-3 py-1 rounded-full bg-[#FFF3EC] text-[11.5px] font-semibold text-[#18191B]">
                짧은 휴식이 길어지지 않게 바로 복귀
              </span>
            </div>
          `,
          primaryBtn: "공부 복귀하기",
          userReplyAfterDismiss: "응, 다시 자리 앉아서 국어 문학 시작할게!",
          chatCardTitle: "📚 13:30 점심 후 복귀 알림",
          chatCardText: "점심 맛있게 먹었어? 이제 슬슬 다시 공부할 시간이야. 다음은 국어 문학 1강이야!"
        },
        nextPreview: "🎧 16:30 산책 휴식 (20분) 알림 받기",
        nextRoleHint: "디디 먼저 알림 · 탭(↑)하여 실행"
      },
      // 14. FULLSCREEN ALARM (16:30): 20-Minuten-Spazierpause mit Musikvorschlag & Live-Timer
      {
        num: 14,
        chapter: 3,
        clock: "16:30",
        dayPill: "월요일 오후",
        diText: "16:30 산책 휴식 도착",
        type: "proactive-takeover",
        divider: "월요일 오후 16:30 · 산책 휴식",
        takeover: {
          badge: "디디 먼저 알림 · 16:30 산책 휴식",
          icon: "🎧",
          time: "16:30",
          title: "잠깐 쉬어갈 시간이야.",
          bodyHtml: `
            <div class="space-y-3 text-left">
              <div class="ios-glass-card rounded-[20px] p-4">
                <p class="text-[14.5px] leading-[1.55] text-[#18191B]">
                  지금까지 너무 잘했어! 풀던 문제만 마무리하고 잠깐 나가서 걸어보자. 산책하면서 들을 노래도 골라놨어.
                </p>
              </div>
              <div class="ios-glass-accent rounded-[18px] p-3.5 flex items-center justify-between">
                <div class="flex items-center gap-2.5">
                  <div class="w-10 h-10 rounded-[12px] bg-[#18191B] text-white flex items-center justify-center text-[16px]">🎵</div>
                  <div>
                    <p class="text-[13px] font-bold text-[#18191B]">산책 리프레시 플레이리스트</p>
                    <p class="text-[11px] text-[#686D76]">Spotify · Apple Music 바로 열기</p>
                  </div>
                </div>
                <span class="px-2.5 py-1 rounded-full bg-white text-[11px] font-bold text-[#18191B] border border-[#FF9E6D]/40">20분</span>
              </div>
            </div>
          `,
          primaryBtn: "휴식 수락 (20분)",
          secondaryBtn: "미루기",
          startWalkTimer: true,
          chatCardTitle: "🎧 16:30 산책 휴식 (20분)",
          chatCardText: "잠깐 쉬어갈 시간이야! 산책하면서 들을 Spotify / Apple Music 음악 제안과 함께 20분 타이머를 시작했어."
        },
        nextPreview: "🍽️ 18:20 저녁 식사 전 체크 알림 받기",
        nextRoleHint: "디디 먼저 알림 · 탭(↑)하여 실행"
      },
      // 15. FULLSCREEN ALARM (18:20): Check-in vor dem Abendessen (비문학 2지문 erledigt)
      {
        num: 15,
        chapter: 3,
        clock: "18:20",
        dayPill: "월요일 저녁",
        diText: "18:20 저녁 전 완료 체크",
        type: "proactive-takeover",
        divider: "월요일 오후 18:20 · 저녁 전 체크",
        takeover: {
          badge: "디디 먼저 알림 · 18:20 저녁 전 체크",
          icon: "🍽️",
          time: "18:20",
          title: "곧 저녁 먹을 시간이네!",
          bodyHtml: `
            <div class="ios-glass-card rounded-[22px] p-5 text-center space-y-2">
              <p class="text-[15.5px] leading-[1.55] text-[#18191B]">
                조정해 둔 <strong>국어 비문학 2지문</strong>은<br/>다 끝냈어?
              </p>
              <span class="inline-block px-3 py-1 rounded-full bg-[#FFF3EC] text-[11.5px] font-semibold text-[#18191B]">
                19:00 가족 저녁 식사 전 마무리
              </span>
            </div>
          `,
          primaryBtn: "응, 비문학 2지문 다 끝내고 집 가는 길!",
          userReplyAfterDismiss: "응, 비문학 2지문 다 끝내고 집 가는 길!",
          chatCardTitle: "🍽️ 18:20 저녁 전 체크",
          chatCardText: "곧 저녁 먹을 시간이네! 조정해 둔 국어 비문학 2지문은 다 끝냈어?"
        },
        nextPreview: "🌙 22:30 오늘의 기록 저녁 회고 받기",
        nextRoleHint: "디디 먼저 알림 · 탭(↑)하여 실행"
      },
      // 16. FULLSCREEN ALARM (22:30): Tagesrückblick ('총 순공 시간: 6시간 40분')
      {
        num: 16,
        chapter: 3,
        clock: "22:30",
        dayPill: "월요일 밤",
        diText: "총 순공 시간 6시간 40분",
        type: "proactive-takeover",
        divider: "월요일 오후 10:30 · 오늘의 기록",
        takeover: {
          badge: "디디 먼저 알림 · 22:30 오늘의 기록",
          icon: "🌙",
          time: "22:30",
          title: "오늘 하루 어땠어?",
          bodyHtml: `
            <div class="space-y-2.5 text-left">
              <div class="ios-glass-accent rounded-[20px] p-4 space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-[11.5px] font-bold text-[#686D76]">오늘의 기록</span>
                  <span class="px-2.5 py-0.5 rounded-full bg-white text-[11px] font-bold text-[#18191B]">정말 잘했어!</span>
                </div>
                <p class="text-[26px] font-bold tracking-[-0.03em] text-[#18191B] tabular-nums leading-tight">
                  총 순공 시간: 6시간 40분
                </p>
                <p class="text-[12px] text-[#18191B] leading-[1.45]">
                  • 완료: <strong>수학 인강 2강</strong> · <strong>기출 13문제</strong> · <strong>비문학 2지문</strong>
                </p>
                <div class="bg-white/90 rounded-[12px] p-2.5 text-[11.5px] text-[#18191B] space-y-1 border border-[#ECEEF0]">
                  <p>• <strong>내일 첫 시작:</strong> 남은 수학 기출 2문제</p>
                  <p>• <strong>오답 복습:</strong> 화·목 학원 피해 <strong>이틀 뒤(수요일)</strong> 배치</p>
                </div>
              </div>
            </div>
          `,
          primaryBtn: "오늘 하루 마무리",
          chatCardTitle: "🌙 22:30 오늘의 기록 · 총 순공 시간: 6시간 40분",
          chatCardText: "수학 인강 2강 · 기출 13문제 · 비문학 2지문 완료! 남은 수학 2문제는 내일 첫 시작으로, 오답 복습은 이틀 뒤(수요일)로 배치했어."
        },
        nextPreview: "오후에 잠깐 쳐졌는데 끝까지 해냈어.",
        nextRoleHint: "지우 마지막 소감 · 탭(↑)하여 전송"
      },
      // 17. Jiwoo & Didi Abschluss-Dialog -> Triggers 50/10 Afternoon Breaks from Tuesday!
      {
        num: 17,
        chapter: 3,
        clock: "22:31",
        dayPill: "월요일 밤",
        diText: "화~금 오후 50/10 패턴 반영됨",
        type: "closing-dialogue",
        userText: "오후에 잠깐 쳐졌는데 끝까지 해냈어.",
        didiText: "기억해둘게! 그럼 내일(화요일)부터는 <strong>오후에 50분 공부하고 10분씩 자주 쉬는 패턴</strong>으로 배치해 볼게. 오늘 정말 고생 많았어.",
        nextPreview: "📅 주간 일정에서 50/10 패턴 & 수요일 이월 확인하기",
        nextRoleHint: "시나리오 완료 · 탭(↑)하여 캘린더 열기",
        isFinalStep: true
      }
    ];

    // ------------------------------------------------------------------------
    // Realistic 7-Day Weekly Schedules (월 ~ 일)
    // Includes Base Mode + 50-Min Focus / 10-Min Break Afternoon Mode (화~금)
    // ------------------------------------------------------------------------
    const BASE_WEEKLY_SCHEDULES = {
      "월": [
        { time: "09:30", title: "수학 인강 13~14강", tag: "오전 집중" },
        { time: "10:30", title: "수학 기출 15문제 (13문제 완료)", tag: "2문제 내일 이월" },
        { time: "13:30", title: "국어 문학 1강", tag: "점심 복귀" },
        { time: "15:00", title: "영어 어휘 + 독해 2지문", tag: "오후 학습" },
        { time: "16:30", title: "산책 휴식 20분 🎧", tag: "리프레시", isBreak: true },
        { time: "17:00", title: "국어 비문학 3지문", rescheduledTitle: "국어 비문학 2지문", tag: "2지문으로 조정됨", isRescheduledTarget: true },
        { time: "21:00", title: "오늘 오답 복습", tag: "수요일로 이월됨", isMovedAway: true }
      ],
      "화": [
        { time: "09:30", title: "남은 수학 기출 2문제 (첫 시작)", tag: "어제 이월", isAccent: true },
        { time: "10:30", title: "수학 미적분 인강 15~16강", tag: "오전 수학" },
        { time: "14:00", title: "국어 비문학 3지문", tag: "오후 집중" },
        { time: "16:30", title: "산책 휴식 20분 🎧", tag: "리프레시", isBreak: true },
        { time: "19:00", title: "영어 단과 학원 (고정 일정)", tag: "사진 스캔 반영", isAccent: true },
        { time: "21:30", title: "영어 학원 복습 20분", tag: "마무리" }
      ],
      "수": [
        { time: "09:30", title: "수학 미적분 기출 15문제", tag: "오전 집중" },
        { time: "11:00", title: "국어 문학 2강", tag: "오전 학습" },
        { time: "14:00", title: "영어 독해 3지문", tag: "오후 집중" },
        { time: "16:30", title: "산책 휴식 20분 🎧", tag: "리프레시", isBreak: true },
        { time: "17:30", title: "국어 비문학 3지문", tag: "실전 독해" },
        { time: "21:00", title: "오답 복습 (월요일에서 이월됨)", tag: "월요일에서 이월됨", isCarryOverItem: true }
      ],
      "목": [
        { time: "09:30", title: "수학 인강 17~18강", tag: "오전 수학" },
        { time: "11:00", title: "미적분 약점 유형 10문제", tag: "맞춤 보강" },
        { time: "14:00", title: "국어 비문학 3지문", tag: "오후 집중" },
        { time: "16:30", title: "산책 휴식 20분 🎧", tag: "리프레시", isBreak: true },
        { time: "19:00", title: "영어 단과 학원 (고정 일정)", tag: "사진 스캔 반영", isAccent: true },
        { time: "21:30", title: "오늘 핵심 요약 15분", tag: "마무리" }
      ],
      "금": [
        { time: "09:30", title: "수학 실전 하프 모의고사", tag: "주간 점검" },
        { time: "11:00", title: "수학 오답 집중 복습", tag: "약점 보완" },
        { time: "14:00", title: "국어 문학 + 비문학 세트", tag: "실전 감각" },
        { time: "16:30", title: "영어 주간 어휘 테스트", tag: "암기 점검" },
        { time: "19:30", title: "친구들과 저녁 약속 🍝", tag: "주말 리프레시", isSocial: true }
      ],
      "토": [
        { time: "10:00", title: "주간 누적 오답 총정리", tag: "오전 독서실" },
        { time: "11:30", title: "수학 인강 19~20강", tag: "진도 보충" },
        { time: "14:00", title: "영어 듣기 + 독해 실전 2지문", tag: "감각 유지" },
        { time: "16:30", title: "영화 관람 · 리프레시 데이 🎬", tag: "컨디션 회복", isSocial: true },
        { time: "20:00", title: "가벼운 산책 및 휴식", tag: "번아웃 방지", isBreak: true }
      ],
      "일": [
        { time: "10:30", title: "한 주 미완료 과제 보충", tag: "유연 조정" },
        { time: "14:00", title: "독서실 주간 미니 모의 점검", tag: "독서실 일정" },
        { time: "17:00", title: "다음 주 학습 목표 브리핑", tag: "디디 상담", isAccent: true },
        { time: "20:00", title: "자유 휴식 및 다음 주 준비", tag: "마무리", isBreak: true }
      ]
    };

    // Afternoon 50-Min Study + 10-Min Break Schedules for Tue-Fri (Activated at Step 17)
    const FIFTY_TEN_AFTERNOONS = {
      "화": [
        { time: "09:30", title: "남은 수학 기출 2문제 (첫 시작)", tag: "어제 이월", isAccent: true },
        { time: "10:30", title: "수학 미적분 인강 15~16강", tag: "오전 수학" },
        { time: "14:00", title: "국어 비문학 집중 (50분)", tag: "50분 집중" },
        { time: "14:50", title: "짧은 휴식 & 스트레칭 (10분)", tag: "10분 휴식", isBreak: true },
        { time: "15:00", title: "영어 독해 훈련 (50분)", tag: "50분 집중" },
        { time: "15:50", title: "짧은 휴식 & 환기 (10분)", tag: "10분 휴식", isBreak: true },
        { time: "16:00", title: "어휘 암기 & 예습 (50분)", tag: "50분 집중" },
        { time: "19:00", title: "영어 단과 학원 (고정 일정)", tag: "사진 스캔 반영", isAccent: true }
      ],
      "수": [
        { time: "09:30", title: "수학 미적분 기출 15문제", tag: "오전 집중" },
        { time: "14:00", title: "국어 문학 2강 (50분)", tag: "50분 집중" },
        { time: "14:50", title: "짧은 휴식 & 물 마시기 (10분)", tag: "10분 휴식", isBreak: true },
        { time: "15:00", title: "영어 독해 3지문 (50분)", tag: "50분 집중" },
        { time: "15:50", title: "짧은 휴식 & 산책 (10분)", tag: "10분 휴식", isBreak: true },
        { time: "16:00", title: "국어 비문학 3지문 (50분)", tag: "50분 집중" },
        { time: "21:00", title: "오답 복습 (월요일에서 이월됨)", tag: "월요일에서 이월됨", isCarryOverItem: true }
      ],
      "목": [
        { time: "09:30", title: "수학 인강 17~18강", tag: "오전 수학" },
        { time: "14:00", title: "미적분 약점 유형 (50분)", tag: "50분 집중" },
        { time: "14:50", title: "짧은 휴식 & 눈 휴식 (10분)", tag: "10분 휴식", isBreak: true },
        { time: "15:00", title: "국어 비문학 3지문 (50분)", tag: "50분 집중" },
        { time: "15:50", title: "짧은 휴식 & 음악 감상 (10분)", tag: "10분 휴식", isBreak: true },
        { time: "16:00", title: "학원 과제 사전 점검 (50분)", tag: "50분 집중" },
        { time: "19:00", title: "영어 단과 학원 (고정 일정)", tag: "사진 스캔 반영", isAccent: true }
      ],
      "금": [
        { time: "09:30", title: "수학 실전 하프 모의고사", tag: "주간 점검" },
        { time: "14:00", title: "국어 문학+비문학 세트 (50분)", tag: "50분 집중" },
        { time: "14:50", title: "짧은 휴식 & 스트레칭 (10분)", tag: "10분 휴식", isBreak: true },
        { time: "15:00", title: "영어 주간 어휘 테스트 (50분)", tag: "50분 집중" },
        { time: "15:50", title: "짧은 휴식 & 정리 (10분)", tag: "10분 휴식", isBreak: true },
        { time: "16:00", title: "주간 오답 아카이빙 (50분)", tag: "50분 집중" },
        { time: "19:30", title: "친구들과 저녁 약속 🍝", tag: "주말 리프레시", isSocial: true }
      ]
    };

    const WEEKDAY_DATES = {
      "월": "12/7",
      "화": "12/8",
      "수": "12/9",
      "목": "12/10",
      "금": "12/11",
      "토": "12/12",
      "일": "12/13"
    };

    // ------------------------------------------------------------------------
    // Initialization
    // ------------------------------------------------------------------------
    window.addEventListener("DOMContentLoaded", () => {
      resetStory();
      renderWeekdayPills();
      renderWeeklyTimeline();
    });

    // ------------------------------------------------------------------------
    // Step-by-Step Storyboard Chat Engine
    // ------------------------------------------------------------------------
    function resetStory() {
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

      document.getElementById("proactive-overlay").classList.add("hidden");
      document.getElementById("schedule-tab-dot").classList.add("hidden");
      document.getElementById("chat-feed").innerHTML = "";

      renderStep(0, false);
      renderWeekdayPills();
      renderWeeklyTimeline();
    }

    function advanceStoryStep() {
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
        currentStepIndex += 1;
        renderStep(currentStepIndex, false);
      }
    }

    function jumpToChapter(chapterNum) {
      const targetIdx = STORY_STEPS.findIndex((s) => s.chapter === chapterNum);
      if (targetIdx === -1) return;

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

      if (isRescheduled || isFiftyTenMode) {
        document.getElementById("schedule-tab-dot").classList.remove("hidden");
      }
      renderWeekdayPills();
      renderWeeklyTimeline();
    }

    function renderStep(idx, instant) {
      const step = STORY_STEPS[idx];
      if (!step) return;

      // Update Top Chrome & Chapter Pills
      document.getElementById("ios-clock").textContent = step.clock;
      document.getElementById("nav-day-pill").textContent = step.dayPill;
      document.getElementById("di-text").textContent = step.diText;
      updateChapterPillUI(step.chapter);

      // Update iOS Chat Composer Preview Input
      document.getElementById("step-progress-text").textContent = `메시지 ${step.num} / ${STORY_STEPS.length}`;
      document.getElementById("chat-preview-input").value = step.nextPreview;
      document.getElementById("input-role-hint").textContent = step.nextRoleHint;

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
    }

    function updateChapterPillUI(activeChapter) {
      [1, 2, 3].forEach((c) => {
        const pill = document.getElementById(`chap-pill-${c}`);
        if (c === activeChapter) {
          pill.className = "ios-btn py-1.5 px-2 rounded-[10px] text-[11px] font-semibold bg-white text-[#18191B] shadow-2xs truncate";
        } else {
          pill.className = "ios-btn py-1.5 px-2 rounded-[10px] text-[11px] font-medium text-[#686D76] truncate";
        }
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

      document.getElementById("takeover-badge").textContent = isReplay
        ? `${t.badge} (다시 보기)`
        : t.badge;
      document.getElementById("takeover-icon").textContent = t.icon;
      document.getElementById("takeover-time-big").textContent = t.time;
      document.getElementById("takeover-title").textContent = t.title;
      document.getElementById("takeover-body").innerHTML = t.bodyHtml;

      const actionsEl = document.getElementById("takeover-actions");
      actionsEl.innerHTML = `
        <button onclick="dismissProactiveTakeover(false, ${isReplay})" class="ios-btn w-full py-3.5 px-5 rounded-[18px] bg-[#FF9E6D] hover:bg-[#F28852] text-[#18191B] font-bold text-[14.5px] shadow-sm flex items-center justify-center">
          ${isReplay ? "확인 · 채팅으로 돌아가기" : t.primaryBtn}
        </button>
        ${(!isReplay && t.secondaryBtn) ? `
          <button onclick="dismissProactiveTakeover(true, false)" class="ios-btn w-full py-2.5 px-4 rounded-[16px] bg-[#F8F9FA] border border-[#ECEEF0] text-[#686D76] font-semibold text-[13px]">
            ${t.secondaryBtn}
          </button>
        ` : ""}
        <p class="text-center text-[10.5px] text-[#686D76] pt-0.5">
          ${isReplay ? "채팅 내역의 알림 카드를 누르면 언제든 다시 볼 수 있어요" : "확인 후에도 채팅창에서 눌러서 언제든 다시 볼 수 있어요"}
        </p>
      `;

      overlay.classList.remove("hidden");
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
        const cardStyle = step.type === "didi-reschedule" ? "ios-glass-accent" : "ios-glass-card";
        row.innerHTML = `
          <div class="w-7 h-7 rounded-full bg-[#FF9E6D] flex items-center justify-center shrink-0 mt-0.5 text-[12px] font-bold text-[#18191B]">디</div>
          <div class="${cardStyle} rounded-[18px] rounded-tl-[4px] px-3.5 py-2.5 max-w-[84%] space-y-1.5">
            <p class="text-[13.5px] leading-[1.52] text-[#18191B]">${step.text}</p>
            ${step.type === "didi-reschedule" ? `
              <div class="pt-0.5 flex flex-wrap gap-1.5">
                <span class="px-2 py-0.5 rounded-full bg-white text-[10px] font-bold text-[#18191B] border border-[#FF9E6D]/50">비문학 3→2지문 축소</span>
                <span class="px-2 py-0.5 rounded-full bg-white text-[10px] font-bold text-[#18191B] border border-[#FF9E6D]/50">오답 복습 → 수요일 이월</span>
              </div>
            ` : ""}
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
          ${!scannedState ? `
            <button id="inline-scan-btn" onclick="triggerDocumentScan()" class="ios-btn w-full py-2.5 rounded-[12px] bg-[#FF9E6D] text-[#18191B] font-bold text-[12.5px]">
              📸 사진 3장 스캔 실행하기
            </button>
          ` : ""}
        `;
        feed.appendChild(card);
      } else if (step.type === "proactive-takeover") {
        // Clickable Proactive Alarm Card in Chat History!
        const t = step.takeover;
        const row = document.createElement("div");
        row.className = `flex items-start gap-2.5 ${animClass}`;
        row.innerHTML = `
          <div class="w-7 h-7 rounded-full bg-[#FF9E6D] flex items-center justify-center shrink-0 mt-0.5 text-[12px] font-bold text-[#18191B]">디</div>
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
            ${t.startWalkTimer && !wasSnoozed ? `
              <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#18191B] text-white text-[10.5px] font-semibold tabular-nums">
                <span class="w-1.5 h-1.5 rounded-full bg-[#FF9E6D]"></span>
                <span id="chat-walk-timer-text">산책 타이머 · 19:58 남음</span>
              </div>
            ` : ""}
            <div class="pt-1 border-t border-[#FF9E6D]/25 flex items-center justify-between text-[10.5px] font-bold text-[#18191B]">
              <span>눌러서 전체 알림 다시 보기 ↗</span>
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
          <div class="w-7 h-7 rounded-full bg-[#FF9E6D] flex items-center justify-center shrink-0 mt-0.5 text-[12px] font-bold text-[#18191B]">디</div>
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
          pill.className = "scan-doc-pill text-[10px] font-semibold bg-[#FFF3EC] px-2 py-0.5 rounded-full text-[#18191B]";
        });
        if (btn) btn.remove();

        // Advance smoothly to Step 3 (Scan confirmation)
        currentStepIndex = 2;
        renderStep(2, false);
      }, 900);
    }

    function startWalkCountdown() {
      if (walkInterval) clearInterval(walkInterval);
      const tick = () => {
        const mins = String(Math.floor(walkSeconds / 60)).padStart(2, "0");
        const secs = String(walkSeconds % 60).padStart(2, "0");
        document.getElementById("di-text").textContent = `산책 휴식 · ${mins}:${secs}`;
        const chatTimerText = document.getElementById("chat-walk-timer-text");
        if (chatTimerText) {
          chatTimerText.textContent = `산책 타이머 · ${mins}:${secs} 남음`;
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
        tabChat.querySelector("span").classList.replace("font-medium", "font-semibold");
        iconChat.classList.add("bg-[#FFF3EC]");

        tabSched.classList.replace("text-[#18191B]", "text-[#686D76]");
        tabSched.querySelector("span").classList.replace("font-semibold", "font-medium");
        iconSched.classList.remove("bg-[#FFF3EC]");
      } else {
        chatView.classList.add("hidden");
        schedView.classList.remove("hidden");
        document.getElementById("schedule-tab-dot").classList.add("hidden");

        tabSched.classList.replace("text-[#686D76]", "text-[#18191B]");
        tabSched.querySelector("span").classList.replace("font-medium", "font-semibold");
        iconSched.classList.add("bg-[#FFF3EC]");

        tabChat.classList.replace("text-[#18191B]", "text-[#686D76]");
        tabChat.querySelector("span").classList.replace("font-semibold", "font-medium");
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
        const hasFiftyTenDot = isFiftyTenMode && ["화", "수", "목", "금"].includes(day);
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
      const visibleItems = rawItems.filter((item) => !(item.isCarryOverItem && !isRescheduled));

      const box = document.getElementById("timeline-scroll-box");
      const heading = document.getElementById("schedule-day-heading");
      const modeBadge = document.getElementById("schedule-mode-badge");
      const fiftyTenBanner = document.getElementById("fifty-ten-banner");
      const scrollHint = document.getElementById("scroll-hint-label");

      heading.textContent = `${selectedWeekday}요일 일정 · ${visibleItems.length}개 항목`;
      scrollHint.textContent = visibleItems.length > 5
        ? `총 ${visibleItems.length}개 · 아래로 스크롤 ↕`
        : "전체 일정 표시 중";

      // Header Badge & 50/10 Banner State
      if (isFiftyTenMode) {
        fiftyTenBanner.classList.remove("hidden");
        modeBadge.textContent = "50/10 휴식 반영";
        modeBadge.className = "px-2.5 py-1 rounded-full bg-[#FF9E6D] text-[10.5px] font-bold text-[#18191B]";
      } else if (isRescheduled) {
        fiftyTenBanner.classList.add("hidden");
        modeBadge.textContent = "가족 식사 조정됨";
        modeBadge.className = "px-2.5 py-1 rounded-full bg-[#FFF3EC] border border-[#FF9E6D]/50 text-[10.5px] font-bold text-[#18191B]";
      } else {
        fiftyTenBanner.classList.add("hidden");
        modeBadge.textContent = "기본 루틴";
        modeBadge.className = "px-2.5 py-1 rounded-full bg-[#F8F9FA] border border-[#ECEEF0] text-[10.5px] font-semibold text-[#686D76]";
      }

      box.innerHTML = "";

      visibleItems.forEach((item) => {
        const row = document.createElement("div");

        let rowStyle = "bg-white border border-[#ECEEF0]";
        let titleStyle = "text-[13.5px] font-semibold text-[#18191B]";
        let timeStyle = "text-[12px] font-bold text-[#686D76] tabular-nums w-11 shrink-0";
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
          timeStyle = "text-[12px] font-semibold text-[#A6ACB5] line-through tabular-nums w-11 shrink-0";
          titleStyle = "text-[13.5px] font-medium text-[#A6ACB5] line-through";
          badgeHtml = `<span class="px-2 py-0.5 rounded-full bg-[#FFF3EC] border border-[#FF9E6D]/50 text-[10px] font-bold text-[#18191B] shrink-0">수요일로 이월됨 →</span>`;
        }

        if (item.isCarryOverItem && isRescheduled) {
          rowStyle = "ios-glass-accent border border-[#FF9E6D]";
          badgeHtml = `<span class="px-2 py-0.5 rounded-full bg-[#FF9E6D] text-[10px] font-bold text-[#18191B] shrink-0">월요일에서 이월됨</span>`;
        }

        // Fixed height 66px so max 5 items are visible inside the 368px scroll box
        row.className = `${rowStyle} rounded-[16px] px-3.5 h-[66px] flex items-center justify-between gap-2 transition-all`;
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
