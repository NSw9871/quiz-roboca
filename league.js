/* KGLeague — 공통 주간 리그 모듈 (네임스페이스 주입형)
 * 설정 주입: window.KGLeagueConfig = { storageKey, namespace, appName, accent, onLearn }
 * 현재 앱:   { storageKey: 'vkq_v1.league.v1', namespace: '_vkq1', appName: '퀴즈로보카' }
 */
(function (root) {
  'use strict';

  var CFG = Object.assign({
    storageKey: 'vkq_v1.league.v1',
    namespace: '_vkq1',
    appName: '퀴즈로보카',
    accent: '#6B5BEF',
    onLearn: null
  }, root.KGLeagueConfig || {});

  /* XSS 안전 이스케이프 */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /* 승급·강등 기준 상수 (30인 기준: 1~10위 승급, 11~25위 유지, 26~30위 강등) */
  var PROMO_TOP = 10;
  var DEMOTE_FROM = 26;

  function zoneBounds(tierIdx, total) {
    var n = Math.max(0, total || 0);
    if (n <= 1) return { promoEnd: 0, demoteStart: 0 };
    var promoEnd = 0;
    var demoteStart = 0;
    if (n >= 30) {
      promoEnd = PROMO_TOP;
      demoteStart = DEMOTE_FROM;
    } else {
      promoEnd = Math.max(1, Math.round(n * (PROMO_TOP / 30)));
      var demoteCount = Math.max(1, Math.round(n * ((30 - DEMOTE_FROM + 1) / 30)));
      demoteStart = Math.max(promoEnd + 2, n - demoteCount + 1);
      if (demoteStart > n) demoteStart = 0;
    }
    if (tierIdx <= 0) demoteStart = 0;                 // 브론즈: 강등존 없음
    if (tierIdx >= TIERS.length - 1) promoEnd = 0;      // 마스터: 승급존 없음
    return { promoEnd: promoEnd, demoteStart: demoteStart };
  }

  /* 1~3위 금·은·동 트로피 인라인 SVG */
  function trophySVG(rank) {
    var pal = rank === 1
      ? { body: '#FFC93C', shade: '#E5A317', rim: '#FFE484', num: '#8A5A00' }
      : rank === 2
      ? { body: '#C8D3E0', shade: '#95A4B8', rim: '#E7EEF7', num: '#475569' }
      : { body: '#E89B63', shade: '#C06B34', rim: '#F8C49B', num: '#6E3610' };
    return '<svg class="kgl-trophy" width="26" height="26" viewBox="0 0 28 28" aria-label="' + rank + '위">' +
      '<path d="M8 5h12v6c0 4-2.7 7-6 7s-6-3-6-7V5z" fill="' + pal.body + '" stroke="' + pal.shade + '" stroke-width="1.2"/>' +
      '<path d="M8 7H5c0 3 1.3 5 3.5 5.4M20 7h3c0 3-1.3 5-3.5 5.4" fill="none" stroke="' + pal.shade + '" stroke-width="1.6" stroke-linecap="round"/>' +
      '<rect x="12" y="17.5" width="4" height="3.5" fill="' + pal.shade + '"/>' +
      '<rect x="9" y="21" width="10" height="3" rx="1.2" fill="' + pal.body + '" stroke="' + pal.shade + '" stroke-width="1"/>' +
      '<ellipse cx="14" cy="5.5" rx="6" ry="1.4" fill="' + pal.rim + '"/>' +
      '<text x="14" y="13.8" text-anchor="middle" font-size="8.6" font-weight="900" fill="' + pal.num + '">' + rank + '</text>' +
    '</svg>';
  }


  /* 10단계 리그 티어 (참고 이미지 4장 색상·단계별 화려화 반영) */
  var TIERS = [
    { id: 'bronze',     name: '브론즈',     main: '#C87E4A', dark: '#9B5627', light: '#E6A778', gem: '#8A481E', style: 'gem',   promoteTop: 3, demoteBottom: 0 },
    { id: 'silver',     name: '실버',       main: '#86B3CD', dark: '#5A87A3', light: '#B3D3E6', gem: '#4B7894', style: 'gem',   promoteTop: 3, demoteBottom: 2 },
    { id: 'gold',       name: '골드',       main: '#FFC126', dark: '#D99400', light: '#FFE07A', gem: '#E08B00', style: 'gem',   promoteTop: 3, demoteBottom: 2 },
    { id: 'sapphire',   name: '사파이어',   main: '#2CB3FF', dark: '#0B85D6', light: '#7CD3FF', gem: '#0068B8', style: 'gem',   promoteTop: 3, demoteBottom: 2 },
    { id: 'ruby',       name: '루비',       main: '#FF5447', dark: '#D4281D', light: '#FF9085', gem: '#B71C1C', style: 'gem',   promoteTop: 3, demoteBottom: 2 },
    { id: 'emerald',    name: '에메랄드',   main: '#16C79A', dark: '#099672', light: '#6DE8C8', gem: '#057559', style: 'gem',   promoteTop: 3, demoteBottom: 2 },
    { id: 'rosestar',   name: '로즈스타',   main: '#FF5FD8', dark: '#CC26A8', light: '#FFA3EC', gem: '#B31990', style: 'wing',  promoteTop: 3, demoteBottom: 2 },
    { id: 'platinum',   name: '플래티넘',   main: '#8EA6A8', dark: '#5E787B', light: '#C0D4D6', gem: '#4A6264', style: 'wing',  promoteTop: 3, demoteBottom: 2 },
    { id: 'aquamarine', name: '아쿠아마린', main: '#1BD7E4', dark: '#00A3B5', light: '#7AEFF7', gem: '#008294', style: 'sword', promoteTop: 3, demoteBottom: 2 },
    { id: 'master',     name: '마스터',     main: '#7E93F1', dark: '#4B5FCC', light: '#BCC7FF', gem: '#1BE4BE', style: 'crown', promoteTop: 0, demoteBottom: 2 }
  ];

  /* 인라인 고해상도 방패형 SVG 엠블럼 */
  function shieldSVG(tier) {
    var m = tier.main, d = tier.dark, l = tier.light, g = tier.gem;
    var extras = '';
    if (tier.style === 'wing' || tier.style === 'sword' || tier.style === 'crown') {
      extras +=
        '<path d="M22 44 C10 40, 8 28, 16 22 C13 31, 18 35, 24 37 Z" fill="' + l + '"/>' +
        '<path d="M18 56 C7 53, 6 43, 14 38 C12 45, 17 48, 22 50 Z" fill="' + m + '"/>' +
        '<path d="M20 68 C11 66, 10 58, 17 53 C16 59, 20 62, 25 63 Z" fill="' + d + '"/>' +
        '<path d="M78 44 C90 40, 92 28, 84 22 C87 31, 82 35, 76 37 Z" fill="' + l + '"/>' +
        '<path d="M82 56 C93 53, 94 43, 86 38 C88 45, 83 48, 78 50 Z" fill="' + m + '"/>' +
        '<path d="M80 68 C89 66, 90 58, 83 53 C84 59, 80 62, 75 63 Z" fill="' + d + '"/>';
    }
    if (tier.style === 'sword' || tier.style === 'crown') {
      extras +=
        '<path d="M26 84 L74 18 L77 20 L29 86 Z" fill="' + d + '"/>' +
        '<path d="M74 84 L26 18 L23 20 L71 86 Z" fill="' + d + '"/>' +
        '<polygon points="50,10 56,18 50,24 44,18" fill="' + l + '" stroke="' + d + '" stroke-width="1.5"/>';
    }
    if (tier.style === 'crown') {
      extras +=
        '<path d="M24 26 L32 14 L42 22 L50 10 L58 22 L68 14 L76 26 Z" fill="#FFC126" stroke="#D99400" stroke-width="2" stroke-linejoin="round"/>';
    }

    var centerIcon = '';
    if (tier.style === 'gem' || tier.style === 'crown') {
      centerIcon =
        '<polygon points="50,31 67,50 50,69 33,50" fill="' + g + '"/>' +
        '<polygon points="50,31 67,50 50,50" fill="' + l + '" opacity=".55"/>' +
        '<polygon points="50,31 33,50 50,50" fill="#fff" opacity=".32"/>' +
        '<polygon points="50,69 67,50 50,50" fill="#000" opacity=".16"/>';
    } else {
      centerIcon =
        '<polygon points="50,32 55.2,44.2 68.5,45.3 58.3,53.9 61.5,67 50,59.8 38.5,67 41.7,53.9 31.5,45.3 44.8,44.2" fill="' + l + '" stroke="' + d + '" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<polygon points="50,32 55.2,44.2 50,50 44.8,44.2" fill="#fff" opacity=".45"/>' +
        '<polygon points="50,50 61.5,67 50,59.8 38.5,67" fill="' + d + '" opacity=".28"/>';
    }

    return (
      '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        extras +
        '<path d="M50 18 L77 28 C78 55 68 74 50 84 C32 74 22 55 23 28 Z" fill="' + d + '"/>' +
        '<path d="M50 22 L73 30.5 C74 54 65 71 50 80 C35 71 26 54 27 30.5 Z" fill="' + m + '"/>' +
        '<path d="M50 27 L67.5 33.8 C68.3 52 61 66 50 74 C39 66 31.7 52 32.5 33.8 Z" fill="' + l + '" opacity=".45"/>' +
        '<path d="M50 29 L66 35 C66.6 51.5 60 64.5 50 72 C40 64.5 33.4 51.5 34 35 Z" fill="' + m + '"/>' +
        centerIcon +
      '</svg>'
    );
  }

  /* 미참여 상태 파스텔 성(castle) SVG 일러스트 */
  function castleSVG() {
    return (
      '<svg class="kgl-castle" viewBox="0 0 180 156" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<rect x="88" y="8" width="4" height="36" rx="2" fill="#D5CDD6"/>' +
        '<path d="M92 10 L118 10 L110 20 L118 30 L92 30 Z" fill="#DDD4DC"/>' +
        '<text x="99" y="25" font-size="13" font-weight="900" fill="#F8F6F8" font-family="system-ui,sans-serif">L</text>' +
        '<rect x="54" y="46" width="72" height="98" rx="4" fill="#ECEAEF"/>' +
        '<path d="M50 42 H64 V50 H76 V42 H88 V50 H96 V42 H108 V50 H118 V42 H130 V58 H50 Z" fill="#E3E0E7"/>' +
        '<rect x="18" y="74" width="38" height="70" rx="2" fill="#DFD8E0"/>' +
        '<path d="M14 68 H26 V76 H34 V68 H44 V76 H56 V84 H14 Z" fill="#ECEAEF"/>' +
        '<rect x="124" y="74" width="38" height="70" rx="2" fill="#DFD8E0"/>' +
        '<path d="M124 68 H136 V76 H146 V68 H154 V76 H166 V84 H124 Z" fill="#ECEAEF"/>' +
        '<path d="M74 144 V120 C74 111 81 104 90 104 C99 104 106 111 106 120 V144 Z" fill="#DDD5DE"/>' +
        '<path d="M80 144 V122 C80 116 84.5 112 90 112 C95.5 112 100 116 100 122 V144 Z" fill="#F5F3F7"/>' +
        '<path d="M80 86 V74 C80 68.5 84.5 64 90 64 C95.5 64 100 68.5 100 74 V86 Z" fill="#DDD5DE"/>' +
        '<path d="M85 84 V75 C85 72 87.2 70 90 70 C92.8 70 95 72 95 75 V84 Z" fill="#F5F3F7"/>' +
        '<path d="M29 116 V106 C29 101.5 32.5 98 37 98 C41.5 98 45 101.5 45 106 V116 Z" fill="#CFC6D1"/>' +
        '<path d="M33 114 V107 C33 104.8 34.8 103 37 103 C39.2 103 41 104.8 41 107 V114 Z" fill="#F2EFF3"/>' +
        '<path d="M135 116 V106 C135 101.5 138.5 98 143 98 C147.5 98 151 101.5 151 106 V116 Z" fill="#CFC6D1"/>' +
        '<path d="M139 114 V107 C139 104.8 140.8 103 143 103 C145.2 103 147 104.8 147 107 V114 Z" fill="#F2EFF3"/>' +
        '<rect x="64" y="96" width="5" height="9" rx="1.5" fill="#E3DCE4"/>' +
        '<rect x="114" y="106" width="5" height="8" rx="1.5" fill="#E3DCE4"/>' +
        '<rect x="110" y="124" width="6" height="8" rx="1.5" fill="#E3DCE4"/>' +
      '</svg>'
    );
  }

  /* KST 주간 키 계산 (매주 월요일 00:00 KST 시작 기준 YYYY-Www) */
  function kstWeekKey(nowMs) {
    var ms = (typeof nowMs === 'number' ? nowMs : Date.now()) + 9 * 3600 * 1000;
    var d = new Date(ms);
    var utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    var dayNum = utc.getUTCDay() || 7;
    utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
    var yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
    var weekNo = Math.ceil((((utc - yearStart) / 86400000) + 1) / 7);
    return utc.getUTCFullYear() + '-W' + (weekNo < 10 ? '0' : '') + weekNo;
  }

  /* 이번 주 마감(매주 월요일 00:00:00 KST)까지 남은 시간 */
  function countdownText(nowMs) {
    var KST = 9 * 3600 * 1000;
    var nowK = (typeof nowMs === 'number' ? nowMs : Date.now()) + KST;
    var d = new Date(nowK);
    var day = d.getUTCDay(); // 0=Sun..6=Sat
    var daysUntilMon = day === 0 ? 1 : (8 - day);
    var endK = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + daysUntilMon, 0, 0, 0, 0);
    var leftMs = Math.max(0, endK - nowK);
    var days = Math.floor(leftMs / 86400000);
    var hours = Math.floor((leftMs % 86400000) / 3600000);
    var mins = Math.floor((leftMs % 3600000) / 60000);
    return '남은 시간: ' + days + '일 ' + hours + '시간 ' + mins + '분';
  }

  /* 로컬 상태 읽기/쓰기 & 주간 자동 정산 */
  function defaultState(wk) {
    return {
      tierIdx: 0,           // 0=브론즈 .. 9=마스터
      weekKey: wk,
      weeklyXp: 0,
      lastResult: null,     // 정산 배너용 문자열
      history: []
    };
  }

  function loadState() {
    var wk = kstWeekKey();
    var st;
    try {
      var raw = root.localStorage && root.localStorage.getItem(CFG.storageKey);
      st = raw ? JSON.parse(raw) : null;
    } catch (e) { st = null; }
    if (!st || typeof st !== 'object') {
      st = defaultState(wk);
      saveState(st);
      return st;
    }
    if (typeof st.tierIdx !== 'number' || st.tierIdx < 0 || st.tierIdx >= TIERS.length) st.tierIdx = 0;
    if (typeof st.weeklyXp !== 'number' || st.weeklyXp < 0) st.weeklyXp = 0;
    if (!Array.isArray(st.history)) st.history = [];
    // 주가 바뀌었으면 지난 주 1회 자동 정산
    if (st.weekKey && st.weekKey !== wk) {
      var prevTier = TIERS[st.tierIdx];
      var outcome = '유지';
      var nextIdx = st.tierIdx;
      if (st.weeklyXp >= 150 && st.tierIdx < TIERS.length - 1) {
        nextIdx = st.tierIdx + 1;
        outcome = '승급';
      } else if (st.weeklyXp === 0 && st.tierIdx > 0) {
        nextIdx = st.tierIdx - 1;
        outcome = '강등';
      }
      st.history.unshift({ week: st.weekKey, xp: st.weeklyXp, from: prevTier.name, to: TIERS[nextIdx].name, outcome: outcome });
      st.history = st.history.slice(0, 12);
      st.lastResult = '지난 주(' + st.weekKey + ') ' + st.weeklyXp + ' XP로 ' + TIERS[nextIdx].name + ' 리그 ' + outcome + '!';
      st.tierIdx = nextIdx;
      st.weekKey = wk;
      st.weeklyXp = 0;
      saveState(st);
    } else if (!st.weekKey) {
      st.weekKey = wk;
      saveState(st);
    }
    return st;
  }

  function saveState(st) {
    try {
      if (root.localStorage) root.localStorage.setItem(CFG.storageKey, JSON.stringify(st));
    } catch (e) {}
  }

  function addXP(delta) {
    var n = parseInt(delta, 10) || 0;
    if (n <= 0) return;
    var st = loadState();
    st.weeklyXp += n;
    saveState(st);
  }

  /* 닉네임 / 가상 기준선(오프라인 또는 Firestore 보안 규칙 미게시 폴백용) */
  function getMyNick() {
    try {
      var pfx = CFG.storageKey.split('.')[0];
      var o = JSON.parse(root.localStorage.getItem(pfx + '.rank.v1') || 'null');
      if (o && o.nick) return String(o.nick);
    } catch (e) {}
    return '나';
  }

  var DEMO_NAMES = [
    '별빛국어','다온학생','하늘구름','민트연필','소리새','푸른솔','노을빛','새벽달','가람','초아',
    '해밀','라온','윤슬','누리','도담','바름','마루','시우','서아','지호',
    '하윤','도윤','수아','민준','예은','주원','서준','지민','태양'
  ];
  var DEMO_COLORS = ['#6B5BEF','#18B47B','#2D9CDB','#F08A24','#E85D75','#5B8DEF','#9B5DE5','#4E9A9A'];
  var DEMO_QUOTES = ['꾸준함이 실력!','하루 10분 도전','어휘왕 가자','','오늘도 한 판!',''];

  function buildBoard(st, tierIdx) {
    var base = 60 + tierIdx * 40;
    var rows = DEMO_NAMES.map(function (nick, i) {
      var rankScore = Math.max(10, base + Math.round((29 - i) * 78) - (i % 3) * 12);
      var online = i === 0 || i === 3 || i === 12;
      var active = online ? '학습 중' : ((12 + i * 3) + '분 전');
      return {
        nick: nick,
        xp: rankScore,
        color: DEMO_COLORS[i % DEMO_COLORS.length],
        ch: nick.charAt(0),
        quote: DEMO_QUOTES[i % DEMO_QUOTES.length],
        online: online,
        active: active,
        me: false
      };
    });
    rows.push({
      nick: getMyNick(),
      xp: st.weeklyXp,
      color: CFG.accent,
      ch: '나',
      quote: '이번 주 목표 달성 중',
      online: true,
      active: '학습 중',
      me: true
    });
    rows.sort(function (a, b) {
      if (b.xp !== a.xp) return b.xp - a.xp;
      return a.me ? -1 : (b.me ? 1 : 0);
    });
    return rows;
  }

  /* UI 상태 */
  var UI = {
    selectedIdx: null,
    onlineStatus: 'fallback', // 'online' | 'fallback'
    sheet: null               // null | 'rules' | 'friends'
  };

  function getSelectedIdx(st) {
    if (typeof UI.selectedIdx === 'number' && UI.selectedIdx >= 0 && UI.selectedIdx < TIERS.length) return UI.selectedIdx;
    return st.tierIdx;
  }

  /* 렌더링 (외부 skin.js의 recordView()에서 호출) */
  function renderView() {
    var st = loadState();
    var selIdx = getSelectedIdx(st);
    var tier = TIERS[selIdx];
    var isCurrent = (selIdx === st.tierIdx);
    var joined = st.weeklyXp > 0;
    var rows = buildBoard(st, selIdx);

    var avPreview =
      '<span class="kgl-av" style="background:#F0565B">서</span>' +
      '<span class="kgl-av" style="background:#2D9CDB">하</span>' +
      '<span class="kgl-av" style="background:#1E2030">별</span>';

    var h = '<div class="kgl-wrap" style="--kgl-accent:' + esc(CFG.accent) + '">';

    // 친구 리그 보기 상단 카드
    h += '<button type="button" class="kgl-friend-card" data-kgl="friends">' +
           '<span class="kgl-friend-title">친구 리그 보기</span>' +
           '<span class="kgl-friend-right">' +
             '<span class="kgl-avatars">' + avPreview + '</span>' +
             '<span class="kgl-more">+12</span>' +
             '<span class="kgl-chev">›</span>' +
           '</span>' +
         '</button>';

    // 지난 주 정산 배너
    if (st.lastResult) {
      h += '<div class="kgl-banner">' +
             '<span>' + esc(st.lastResult) + '</span>' +
             '<button type="button" class="kgl-banner-close" data-kgl="dismiss-banner">확인</button>' +
           '</div>';
    }

    // 가로 스와이프 10단계 방패형 엠블럼 캐러셀
    h += '<div class="kgl-carousel" id="kglCarousel" role="tablist" aria-label="리그 티어 선택">';
    TIERS.forEach(function (t, i) {
      var cls = 'kgl-emb-item' + (i === selIdx ? ' is-center' : '');
      h += '<button type="button" class="' + cls + '" data-kgl="tier" data-idx="' + i + '" role="tab" aria-selected="' + (i === selIdx) + '" aria-label="' + esc(t.name) + ' 리그">' +
             shieldSVG(t) +
           '</button>';
    });
    h += '</div>';

    // 현재 리그 이름 + ? 버튼 + 상태 요약
    h += '<div class="kgl-head">' +
           '<div class="kgl-title-row">' +
             '<h2 class="kgl-title">' + esc(tier.name) + ' 리그</h2>' +
             '<button type="button" class="kgl-qbtn" data-kgl="rules" aria-label="리그 규칙 안내">?</button>' +
           '</div>';

    if (!isCurrent) {
      h += '<p class="kgl-cd">미리보기 · 내 현재 리그: ' + esc(TIERS[st.tierIdx].name) + ' 리그</p>';
    } else if (!joined) {
      h += '<p class="kgl-sub">아직 리그에 참여하지 않았습니다.</p>';
    } else {
      h += '<p class="kgl-sub">내 주간 XP: <b>' + esc(st.weeklyXp.toLocaleString('ko-KR')) + ' XP</b> · ' + esc(st.weekKey) + '</p>' +
           '<span class="kgl-countdown">⏱ ' + esc(countdownText()) + '</span>';
    }
    if (UI.onlineStatus !== 'online') {
      h += '<br><span class="kgl-fallback">온라인 순위표 연결 대기 중 · 내 주간 XP 기록 중</span>';
    }
    h += '</div>';

    // 미참여 vs 참여 본문
    if (!joined && isCurrent) {
      h += '<div class="kgl-empty">' +
             castleSVG() +
             '<p class="kgl-empty-msg">학습하셔서 이번 주<br>리그에 참여하세요.</p>' +
             '<button type="button" class="kgl-cta" data-kgl="learn">학습하러 가기</button>' +
           '</div>';
    } else {
      h += '<div class="kgl-list">';
      var zb = zoneBounds(selIdx, rows.length);
      rows.forEach(function (r, idx) {
        var rank = idx + 1;
        var rCls = 'kgl-row' + (r.me ? ' is-me' : '') + (rank <= 3 ? ' is-top3' : '');
        var rankCell = rank <= 3 ? trophySVG(rank) : '<span class="kgl-rank-num">' + rank + '</span>';
        var actHtml = r.active
          ? '<span class="kgl-row-act' + (r.online ? ' is-on' : '') + '">' + esc(r.active) + ' ' + (r.online ? '●' : '○') + '</span>'
          : '';
        var quoteHtml = r.quote ? '<span class="kgl-row-quote">' + esc(r.quote) + '</span>' : '';
        h += '<div class="' + rCls + '">' +
               '<span class="kgl-rank">' + rankCell + '</span>' +
               '<span class="kgl-row-av" style="background:' + esc(r.color) + '">' + esc(r.ch) + '</span>' +
               '<span class="kgl-row-meta"><span class="kgl-row-name">' + esc(r.nick) + (r.me ? '<span class="kgl-row-tag">나</span>' : '') + '</span>' + quoteHtml + '</span>' +
               '<span class="kgl-row-right"><span class="kgl-row-xp">' + esc(r.xp.toLocaleString('ko-KR')) + ' PT</span>' + actHtml + '</span>' +
             '</div>';
        if (zb.promoEnd > 0 && rank === zb.promoEnd) {
          h += '<div class="kgl-div is-up" role="separator" aria-label="승급존 구분선">' +
                 '<span class="kgl-div-line"></span>' +
                 '<span class="kgl-div-lbl">↑ 승급존 ↑</span>' +
                 '<span class="kgl-div-line"></span>' +
               '</div>';
        }
        if (zb.demoteStart > 0 && rank === zb.demoteStart - 1) {
          h += '<div class="kgl-div is-down" role="separator" aria-label="강등존 구분선">' +
                 '<span class="kgl-div-line"></span>' +
                 '<span class="kgl-div-lbl">↓ 강등존 ↓ <button type="button" class="kgl-div-q" data-kgl="demote-help" aria-label="강등존 도움말">?</button></span>' +
                 '<span class="kgl-div-line"></span>' +
               '</div>';
        }
      });
      h += '</div>';
    }

    // 바텀 시트 (규칙 / 친구 리그)
    if (UI.sheet === 'rules') {
      h += '<div class="kgl-ov" data-kgl="close-sheet">' +
             '<div class="kgl-sheet">' +
               '<div class="kgl-sheet-hd"><h3 class="kgl-sheet-title">주간 리그 규칙</h3><button type="button" class="kgl-sheet-close" data-kgl="close-sheet" aria-label="닫기">×</button></div>' +
               '<ul class="kgl-rule-list">' +
                 '<li class="kgl-rule-item"><b>운영 기간</b>매주 월요일 00:00 ~ 일요일 23:59 (KST 기준) · 주차 키: ' + esc(st.weekKey) + '</li>' +
                 '<li class="kgl-rule-item"><b>참여 조건</b>이번 주 학습 XP가 1점 이상 쌓이면 현재 리그에 자동 참여됩니다.</li>' +
                 '<li class="kgl-rule-item"><b>승급 · 유지 · 강등</b>상위권은 다음 리그 승급(마스터 제외), 하위권은 이전 리그 강등(브론즈 제외), 나머지는 유지됩니다.</li>' +
                 '<li class="kgl-rule-item"><b>동점 처리</b>같은 XP일 때는 먼저 달성한 학습자를 우선 배치합니다.</li>' +
                 '<li class="kgl-rule-item"><b>오프라인 안전 모드</b>온라인 순위표 연결 대기 중에도 내 주간 XP와 티어는 ' + esc(CFG.storageKey) + '에 안전하게 기록됩니다.</li>' +
               '</ul>' +
             '</div>' +
           '</div>';
    } else if (UI.sheet === 'demote-help') {
      h += '<div class="kgl-ov" data-kgl="close-sheet">' +
             '<div class="kgl-sheet">' +
               '<div class="kgl-sheet-hd"><h3 class="kgl-sheet-title">강등존 안내</h3><button type="button" class="kgl-sheet-close" data-kgl="close-sheet" aria-label="닫기">×</button></div>' +
               '<ul class="kgl-rule-list">' +
                 '<li class="kgl-rule-item"><b>강등 기준</b>30인 기준 26위~최하위 학습자는 주간 마감(월요일 00:00 KST) 시 한 단계 아래 리그로 이동합니다.</li>' +
                 '<li class="kgl-rule-item"><b>예외 리그</b>브론즈(최하위) 리그는 강등존이 없으며, 마스터(최상위) 리그는 승급존이 없습니다.</li>' +
                 '<li class="kgl-rule-item"><b>소규모 인원</b>참여자가 30명 미만일 때는 <code>PROMO_TOP=' + PROMO_TOP + '</code> · <code>DEMOTE_FROM=' + DEMOTE_FROM + '</code> 비율로 자동 조정됩니다.</li>' +
               '</ul>' +
             '</div>' +
           '</div>';
    } else if (UI.sheet === 'friends') {
      h += '<div class="kgl-ov" data-kgl="close-sheet">' +
             '<div class="kgl-sheet">' +
               '<div class="kgl-sheet-hd"><h3 class="kgl-sheet-title">친구 리그 순위</h3><button type="button" class="kgl-sheet-close" data-kgl="close-sheet" aria-label="닫기">×</button></div>' +
               '<p class="kgl-sub" style="margin:0 0 12px;text-align:left">온라인 순위표 연결 대기 중 · 내 주간 XP와 기준선 미리보기입니다.</p>' +
               '<div class="kgl-list" style="padding:0">' +
                 rows.slice(0, 6).map(function (r, idx) {
                   return '<div class="kgl-row' + (r.me ? ' is-me' : '') + '">' +
                            '<span class="kgl-rank">' + (idx + 1) + '</span>' +
                            '<span class="kgl-row-av" style="background:' + esc(r.color) + '">' + esc(r.ch) + '</span>' +
                            '<span class="kgl-row-name">' + esc(r.nick) + (r.me ? '<span class="kgl-row-tag">나</span>' : '') + '</span>' +
                            '<span class="kgl-row-xp">' + esc(r.xp.toLocaleString('ko-KR')) + ' PT</span>' +
                          '</div>';
                 }).join('') +
               '</div>' +
             '</div>' +
           '</div>';
    }

    h += '</div>';
    return h;
  }

  /* 이벤트 위임 (한 번만 바인딩) */
  function bindEvents() {
    if (UI._bound || typeof document === 'undefined') return;
    UI._bound = true;
    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('[data-kgl]') : null;
      if (!el) return;
      var act = el.getAttribute('data-kgl');
      if (act === 'tier') {
        UI.selectedIdx = parseInt(el.getAttribute('data-idx'), 10);
        redraw();
        centerSelected(true);
      } else if (act === 'demote-help') { UI.sheet = 'demote-help'; redraw(); return; }
      if (act === 'rules') {
        UI.sheet = 'rules';
        redraw();
      } else if (act === 'friends') {
        UI.sheet = 'friends';
        redraw();
      } else if (act === 'close-sheet') {
        var isCloseBtn = el.classList && el.classList.contains('kgl-sheet-close');
        var isBackdrop = el.classList && el.classList.contains('kgl-ov') && e.target === el;
        if (isCloseBtn || isBackdrop) {
          UI.sheet = null;
          redraw();
        }
      } else if (act === 'dismiss-banner') {
        var st = loadState();
        st.lastResult = null;
        saveState(st);
        redraw();
      } else if (act === 'learn') {
        if (typeof CFG.onLearn === 'function') {
          CFG.onLearn();
        } else if (root.KGSkin && root.KGSkin.SK) {
          root.KGSkin.SK.page = null;
          if (root.state) root.state.view = 'map';
          root.KGSkin.draw();
        }
      }
    });
  }

  function centerSelected(smooth) {
    try {
      var c = document.getElementById('kglCarousel');
      if (!c) return;
      var btn = c.querySelector('.kgl-emb-item.is-center');
      if (btn && btn.scrollIntoView) {
        btn.scrollIntoView({ inline: 'center', block: 'nearest', behavior: smooth ? 'smooth' : 'auto' });
      }
    } catch (e) {}
  }

  function redraw() {
    try {
      if (root.KGSkin && typeof root.KGSkin.draw === 'function') root.KGSkin.draw();
    } catch (e) {}
  }

  /* Firestore 안전 폴백 동기화 (permission-denied / offline 시 예외 없이 폴백 유지) */
  function syncOnlineSafe(db, uid, nick) {
    try {
      if (!db || typeof db.collection !== 'function') { UI.onlineStatus = 'fallback'; return Promise.resolve({ ok: false, reason: 'no-db' }); }
      var st = loadState();
      var col = 'leagues' + CFG.namespace;
      return db.collection(col).doc(st.weekKey).collection('members').doc(uid || 'anon').set({
        nick: String(nick || getMyNick()).slice(0, 20),
        tierIdx: st.tierIdx,
        weeklyXp: st.weeklyXp,
        weekKey: st.weekKey,
        updatedAt: Date.now()
      }, { merge: true }).then(function () {
        UI.onlineStatus = 'online';
        return { ok: true };
      }).catch(function () {
        UI.onlineStatus = 'fallback';
        return { ok: false, reason: 'permission-or-network' };
      });
    } catch (e) {
      UI.onlineStatus = 'fallback';
      return Promise.resolve({ ok: false, reason: 'exception' });
    }
  }

  bindEvents();

  root.KGLeague = {
    CFG: CFG,
    TIERS: TIERS,
    esc: esc,
    kstWeekKey: kstWeekKey,
    PROMO_TOP: PROMO_TOP,
    DEMOTE_FROM: DEMOTE_FROM,
    zoneBounds: zoneBounds,
    trophySVG: trophySVG,
    countdownText: countdownText,
    loadState: loadState,
    saveState: saveState,
    addXP: addXP,
    buildBoard: buildBoard,
    renderView: renderView,
    shieldSVG: shieldSVG,
    castleSVG: castleSVG,
    syncOnlineSafe: syncOnlineSafe,
    centerSelected: centerSelected
  };
})(typeof window !== 'undefined' ? window : globalThis);
