/* === 퀴즈로보카 한국어문회 8급~1급(3,500자) 이어진 학습 길 + 20문항 급수 진단 === */
/* 네임스페이스: vkq_v1.hanja.* 단독 격리 */
(function () {
  'use strict';
  var STORE_KEY = 'vkq_v1.hanja.progress';
  var CHEST_KEY = 'vkq_v1.hanja.chests';
  var MIGRATE_KEY = 'vkq_v1.hanja.migrated_v1';
  var CHEST_REWARD = 25;
  var XS = [195, 255, 286, 255, 195, 135, 104, 135];
  var DATA = window.KGHanjaData || { manifest: {}, radicals: {}, grades: [] };
  var STAGE_SIZE = (DATA.manifest && DATA.manifest.stageSize) || 10;

  var PLACEMENT_RULES = [
    { min: 0, max: 6, grade: '8', label: '8급' },
    { min: 7, max: 12, grade: '7', label: '7급' },
    { min: 13, max: 18, grade: '6', label: '6급' },
    { min: 19, max: 24, grade: '5', label: '5급' },
    { min: 25, max: 28, grade: '4', label: '4급' },
    { min: 29, max: 32, grade: '3', label: '3급' },
    { min: 33, max: 36, grade: '2', label: '2급' },
    { min: 37, max: 40, grade: '1', label: '1급' }
  ];

  var S = {
    view: 'closed', // closed | map | quiz | diag | result | diagResult
    mode: 'stage',  // stage | diag
    gradeId: '8',
    stageIdx: 0,
    stageId: '',
    steps: [],
    idx: 0,
    combo: 0,
    maxCombo: 0,
    correct: 0,
    totalQ: 0,
    xpEarned: 0,
    bonusXP: 0,
    diaEarned: 0,
    startedAt: 0,
    endedAt: 0,
    redo: false,
    passed: false,
    pct: 0,
    picked: null,
    sel3: [],
    matchLeft: null,
    matchDone: {},
    matchErr: null,
    matchWrong: 0,
    fb: null,
    placedRes: null,
    el: null,
    scrollTarget: null,
    popClosedId: null
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function loadProg() {
    try {
      var o = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      if (!o || typeof o !== 'object') o = {};
      if (!o.doneStages || typeof o.doneStages !== 'object') o.doneStages = {};
      if (!o.skippedGrades || typeof o.skippedGrades !== 'object') o.skippedGrades = {};
      if (typeof o.xp !== 'number') o.xp = 0;
      return o;
    } catch (e) {
      return { doneStages: {}, skippedGrades: {}, xp: 0 };
    }
  }
  function saveProg(p) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch (e) {}
  }
  function ensureProgShape(o) {
    if (!o || typeof o !== 'object') o = {};
    if (!o.doneStages || typeof o.doneStages !== 'object') o.doneStages = {};
    if (!o.bestScores || typeof o.bestScores !== 'object') o.bestScores = {};
    if (!o.skippedGrades || typeof o.skippedGrades !== 'object') o.skippedGrades = {};
    if (typeof o.xp !== 'number') o.xp = 0;
    return o;
  }
  function sharedTotalXP() {
    try {
      if (typeof window.totalXP === 'function') return window.totalXP();
    } catch (e) {}
    try {
      var raw = localStorage.getItem('vkq_v1.v1.xp');
      var n = parseInt(raw, 10);
      if (!isNaN(n) && n >= 0) return n;
    } catch (e) {}
    return loadProg().xp || 0;
  }
  function grantSharedXP(delta) {
    var d = Math.round(Number(delta) || 0);
    if (d <= 0) return 0;
    var diaBefore = 0, diaAfter = 0;
    try { if (window.KGShop && typeof KGShop.sync === 'function') diaBefore = KGShop.sync().dia || 0; } catch (e) {}
    var usedMain = false;
    try {
      if (typeof window.addXP === 'function') {
        window.addXP(d);
        usedMain = true;
      }
    } catch (e) {}
    if (!usedMain) {
      try {
        var cur = parseInt(localStorage.getItem('vkq_v1.v1.xp') || '0', 10) || 0;
        localStorage.setItem('vkq_v1.v1.xp', String(cur + d));
      } catch (e) {}
      try {
        if (window.KGLeague && typeof KGLeague.addXP === 'function') KGLeague.addXP(d);
      } catch (e) {}
    }
    try { if (window.KGShop && typeof KGShop.sync === 'function') diaAfter = KGShop.sync().dia || 0; } catch (e) {}
    return Math.max(0, diaAfter - diaBefore);
  }
  function migrateLegacyHanjaXP() {
    try {
      if (localStorage.getItem(MIGRATE_KEY) === '1') return { migrated: false, amount: 0 };
      var p = ensureProgShape(loadProg());
      var legacyXp = Math.max(0, Math.round(Number(p.xp) || 0));
      localStorage.setItem(MIGRATE_KEY, '1');
      if (legacyXp > 0) {
        p.migratedXp = legacyXp;
        saveProg(p);
        grantSharedXP(legacyXp);
        return { migrated: true, amount: legacyXp };
      }
      return { migrated: false, amount: 0 };
    } catch (e) {
      return { migrated: false, amount: 0 };
    }
  }
  function nextHanjaStageInfo(gid, sidx) {
    var gIdx = -1;
    for (var i = 0; i < DATA.grades.length; i++) {
      if (String(DATA.grades[i].id) === String(gid)) { gIdx = i; break; }
    }
    if (gIdx < 0) return null;
    var curSts = stagesOfGrade(DATA.grades[gIdx]);
    if (sidx + 1 < curSts.length) {
      return { gid: String(DATA.grades[gIdx].id), sidx: sidx + 1, label: DATA.grades[gIdx].name + ' ' + (sidx + 2) + '단계' };
    }
    if (gIdx + 1 < DATA.grades.length) {
      var ng = DATA.grades[gIdx + 1];
      var nsts = stagesOfGrade(ng);
      if (nsts.length) return { gid: String(ng.id), sidx: 0, label: ng.name + ' 1단계' };
    }
    return null;
  }
  migrateLegacyHanjaXP();
  function vibOn() {
    try { return localStorage.getItem('vkq_v1.v1.rd.vib') !== '0'; } catch (e) { return true; }
  }
  function vibMs() {
    try {
      if (window.KGVib && typeof KGVib.ms === 'function') return KGVib.ms();
      var v = parseInt(localStorage.getItem('vkq_v1.v1.rd.vibMs') || '300', 10);
      return isNaN(v) ? 300 : v;
    } catch (e) { return 300; }
  }
  function buzz(kind) {
    try {
      if (vibOn() && navigator.vibrate) {
        var ms = vibMs();
        navigator.vibrate(kind === 'tap' ? Math.min(20, ms) : kind === 'card' ? Math.min(40, ms) : ms);
      }
    } catch (e) {}
  }
  function radicalSVGFor(it) {
    var entry = (it && DATA.radicals) ? DATA.radicals[it.radical] : null;
    if (typeof entry === 'string' && entry.indexOf('<svg') >= 0) {
      return { name: (it.radMean || it.radical), svg: entry };
    }
    if (entry && entry.svg) {
      var rawSvg = String(entry.svg);
      var wrapped = rawSvg.indexOf('<svg') >= 0 ? rawSvg : ('<svg viewBox="0 0 100 100" width="72" height="72" aria-hidden="true">' + rawSvg + '</svg>');
      return { name: entry.name || (it.radMean || it.radical), svg: wrapped };
    }
    var rad = (it && it.radical) ? String(it.radical) : '一';
    var nm = (it && it.radMean) ? String(it.radMean) : rad;
    return {
      name: nm,
      svg: '<svg viewBox="0 0 80 80" width="72" height="72" aria-hidden="true">' +
        '<rect x="6" y="6" width="68" height="68" rx="16" fill="#EEEBFF" stroke="#C4B5FD" stroke-width="2.5"/>' +
        '<text x="40" y="53" text-anchor="middle" font-size="40" font-weight="900" fill="#4E3CC9">' + esc(rad) + '</text>' +
      '</svg>'
    };
  }
  function hardPoolOfGrade(g) {
    var items = (g && g.items) ? g.items.slice() : [];
    items.sort(function (a, b) {
      var sa = (a.totalStrokes || 0) * 2 + (a.strokes || 0) * 2 + (a.radical && a.radical !== a.ch ? 5 : 0);
      var sb = (b.totalStrokes || 0) * 2 + (b.strokes || 0) * 2 + (b.radical && b.radical !== b.ch ? 5 : 0);
      return sb - sa;
    });
    return items.slice(0, 20);
  }
  function loadChests() {
    try {
      var a = JSON.parse(localStorage.getItem(CHEST_KEY) || '[]');
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function isChestClaimed(cid) {
    return loadChests().indexOf(String(cid)) >= 0;
  }
  function claimChest(cid) {
    cid = String(cid);
    var a = loadChests();
    if (a.indexOf(cid) >= 0) return { ok: false };
    a.push(cid);
    try { localStorage.setItem(CHEST_KEY, JSON.stringify(a)); } catch (e) {}
    try { if (window.KGShop && KGShop.grantDia) KGShop.grantDia(CHEST_REWARD); } catch (e) {}
    try { window.KGSfx && KGSfx.play && KGSfx.play('right'); } catch (e) {}
    return { ok: true, reward: CHEST_REWARD };
  }
  function chestImgHTML(mode) {
    var m = mode || 'locked';
    var src = (m === 'claimed') ? 'img/treasure_chest_open.webp?v=1229singlebar' : 'img/treasure_chest.webp?v=1229singlebar';
    return '<img class="kgh-chest-img is-' + m + '" src="' + src + '" width="56" height="56" alt="" draggable="false" decoding="async">';
  }
  function toastMsg(msg) {
    try {
      var el = document.querySelector('.kgh-toast');
      if (el && el.parentNode) el.parentNode.removeChild(el);
      el = document.createElement('div');
      el.className = 'kgh-toast';
      el.textContent = msg;
      document.body.appendChild(el);
      setTimeout(function () { if (el && el.parentNode) el.parentNode.removeChild(el); }, 2000);
    } catch (e) {}
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function gradeObj(gid) {
    for (var i = 0; i < DATA.grades.length; i++) {
      if (String(DATA.grades[i].id) === String(gid)) return DATA.grades[i];
    }
    return DATA.grades[0] || null;
  }
  function stagesOfGrade(g) {
    var out = [], items = (g && g.items) || [];
    for (var i = 0; i < items.length; i += STAGE_SIZE) {
      var chunk = items.slice(i, i + STAGE_SIZE);
      var sIdx = Math.floor(i / STAGE_SIZE);
      out.push({
        id: 'g' + g.id + '_s' + (sIdx + 1),
        gradeId: String(g.id),
        order: sIdx + 1,
        items: chunk
      });
    }
    return out;
  }
  function allPool(gid) {
    var gIdx = -1;
    for (var i = 0; i < DATA.grades.length; i++) {
      if (String(DATA.grades[i].id) === String(gid)) { gIdx = i; break; }
    }
    var pool = [];
    if (gIdx >= 0) {
      pool = pool.concat(DATA.grades[gIdx].items || []);
      if (pool.length < 12 && gIdx > 0) pool = pool.concat(DATA.grades[gIdx - 1].items || []);
      if (pool.length < 12 && gIdx < DATA.grades.length - 1) pool = pool.concat(DATA.grades[gIdx + 1].items || []);
    }
    return pool;
  }
  function pickDistractors(target, pool, count) {
    var seen = {};
    seen[target.ch] = true;
    var cands = shuffle(pool).filter(function (x) {
      if (!x || seen[x.ch]) return false;
      if (x.hun === target.hun && x.eum === target.eum) return false;
      seen[x.ch] = true;
      return true;
    });
    return cands.slice(0, count);
  }
  function splitRingSVG(total, done, col) {
    var n = Math.max(1, total || 1), d = Math.max(0, Math.min(n, done || 0));
    var cx = 50, cy = 50, r = 43, out = '';
    if (n === 1) {
      var sc = d >= 1 ? (col || '#86EFAC') : '#DCFCE7';
      out = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + sc + '" stroke-width="6.5"/>';
    } else {
      var gap = 12, step = 360 / n;
      for (var i = 0; i < n; i++) {
        var a0 = -90 + i * step + gap / 2, a1 = -90 + (i + 1) * step - gap / 2;
        var r0 = a0 * Math.PI / 180, r1 = a1 * Math.PI / 180;
        var x0 = (cx + r * Math.cos(r0)).toFixed(2), y0 = (cy + r * Math.sin(r0)).toFixed(2);
        var x1 = (cx + r * Math.cos(r1)).toFixed(2), y1 = (cy + r * Math.sin(r1)).toFixed(2);
        var lg = (a1 - a0) > 180 ? 1 : 0;
        var stroke = i < d ? (col || '#86EFAC') : '#DCFCE7';
        out += '<path d="M ' + x0 + ' ' + y0 + ' A ' + r + ' ' + r + ' 0 ' + lg + ' 1 ' + x1 + ' ' + y1 + '" fill="none" stroke="' + stroke + '" stroke-width="6.5" stroke-linecap="round"/>';
      }
    }
    return '<svg viewBox="0 0 100 100" width="100" height="100" preserveAspectRatio="none" aria-hidden="true">' + out + '</svg>';
  }
  function lightningSVG() {
    return '<svg viewBox="0 0 110 110" width="110" height="110" aria-hidden="true">' +
      '<path class="kgh-bolt-path" d="M 10 80 L 24 62 L 32 72 L 50 38 L 62 56 L 80 34 L 98 28" fill="none" stroke="#4CE8FF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="0.38"/>' +
      '<path class="kgh-bolt-path" d="M 10 80 L 24 62 L 32 72 L 50 38 L 62 56 L 80 34 L 98 28" fill="none" stroke="#7BF2FF" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path class="kgh-bolt-path" d="M 10 80 L 24 62 L 32 72 L 50 38 L 62 56 L 80 34 L 98 28" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path class="kgh-bolt-path kgh-bolt-tip" d="M 88 22 L 101 27 L 91 38" fill="none" stroke="#9BF7FF" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
  }

  /* 단계 퀴즈 생성: 해당 단계의 모든 한자(최대 10자)가 최소 1회 이상 반드시 출제됨 */
  function buildStageSteps(st) {
    var items = st.items;
    var pool = allPool(st.gradeId);
    var steps = [];
    // 1. 부수 개념 카드 (첫 1자 — 모든 급수/한자 100% 표시, SVG 미보유 시 기본 부수 카드 자동 생성)
    var first = items[0];
    if (first) {
      steps.push({ kind: 'morph', item: first, rad: radicalSVGFor(first) });
    }
    // 2. 모든 한자를 최소 1회 이상 출제 (mean 훈음 고르기 + grid6 한자 찾기 + match 4쌍)
    items.forEach(function (it, idx) {
      if (idx < 6 || items.length <= 4) {
        var dist = pickDistractors(it, pool, 3);
        var opts = shuffle([it].concat(dist)).map(function (x) {
          return { label: x.hun + ' ' + x.eum, ch: x.ch };
        });
        steps.push({ kind: 'mean', item: it, opts: opts, answer: it.ch });
      }
    });
    // 3. grid6: 3정답 + 3오답 (중복 없음)
    if (items.length >= 3) {
      var targets = items.slice(Math.max(0, items.length - 6), Math.max(3, items.length - 3)).slice(0, 3);
      if (targets.length < 3) targets = items.slice(0, 3);
      var seen = {};
      targets.forEach(function (t) { seen[t.ch] = true; });
      var d3 = shuffle(pool).filter(function (x) { if (!x || seen[x.ch]) return false; seen[x.ch] = true; return true; }).slice(0, 3);
      if (d3.length === 3) {
        steps.push({
          kind: 'grid6',
          targets: targets,
          prompt: targets.map(function (t) { return t.hun + ' ' + t.eum; }).join(', '),
          cells: shuffle(targets.concat(d3))
        });
      }
    }
    // 4. match: 마지막 4자 짝 맞추기 (모든 한자 출제 보장)
    if (items.length >= 4) {
      var mp = items.slice(items.length - 4);
      steps.push({
        kind: 'match',
        pairs: mp,
        right: shuffle(mp.slice())
      });
    } else {
      items.forEach(function (it) {
        var d2 = pickDistractors(it, pool, 3);
        steps.push({
          kind: 'mean',
          item: it,
          opts: shuffle([it].concat(d2)).map(function (x) { return { label: x.hun + ' ' + x.eum, ch: x.ch }; }),
          answer: it.ch
        });
      });
    }
    return steps;
  }

  /* 최초 1회 40문제 급수 레벨 테스트: 급수별 가장 어려운 20자 풀에서 각 5문제 랜덤 추출 (총 40문항) */
  function buildDiagnosticSteps() {
    var steps = [];
    var used = {};
    var gOrder = ['8', '7', '6', '5', '4', '3', '2', '1'];
    gOrder.forEach(function (gid, qi) {
      var g = gradeObj(gid);
      if (!g) return;
      var pool = allPool(gid);
      var hard20 = hardPoolOfGrade(g);
      var picks = shuffle(hard20).filter(function (x) {
        if (!x || used[x.ch]) return false;
        used[x.ch] = true;
        return true;
      }).slice(0, 5);
      picks.forEach(function (it, idx) {
        var dist = pickDistractors(it, pool, 3);
        var isCharMode = ((qi + idx) % 2 === 1);
        var opts = shuffle([it].concat(dist)).map(function (x) {
          return { label: isCharMode ? x.ch : (x.hun + ' ' + x.eum), ch: x.ch };
        });
        steps.push({
          kind: 'diag',
          gradeId: gid,
          item: it,
          charMode: isCharMode,
          opts: opts,
          answer: it.ch
        });
      });
    });
    return steps.slice(0, 40);
  }

  function gradeFromScore(score) {
    for (var i = 0; i < PLACEMENT_RULES.length; i++) {
      var r = PLACEMENT_RULES[i];
      if (score >= r.min && score <= r.max) return r.grade;
    }
    return '8';
  }

  function ensureEl() {
    if (S.el && S.el.isConnected) return S.el;
    var el = document.createElement('div');
    el.className = 'kgh-ov';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '퀴즈로보카 한자 학습 길');
    document.body.appendChild(el);
    S.el = el;
    return el;
  }

  function renderMap() {
    var prog = loadProg();
    var totalStages = 0, doneStages = 0;
    var firstUnfinished = null;
    DATA.grades.forEach(function (g) {
      var sts = stagesOfGrade(g);
      totalStages += sts.length;
      sts.forEach(function (st) {
        if (prog.doneStages[st.id]) doneStages++;
        else if (!firstUnfinished && !prog.skippedGrades[g.id]) firstUnfinished = st.id;
      });
    });
    if (!firstUnfinished && DATA.grades.length) {
      var fsts = stagesOfGrade(DATA.grades[0]);
      if (fsts.length) firstUnfinished = fsts[0].id;
    }
    var totChars = (DATA.manifest && DATA.manifest.totalChars) || 3500;
    var placedText = prog.placedGrade ? (' · 최근 진단: ' + prog.placedGrade + '급 (' + (prog.lastScore || 0) + '/40)') : '';

    var h = '<div class="kgh-hdr">' +
      '<button type="button" class="kgh-back" data-kgh-act="close" aria-label="닫기">←</button>' +
      '<div class="kgh-hdr-title">한자 학습 길 · ' + totChars.toLocaleString('ko-KR') + '자</div>' +
      '<span class="kgh-hdr-pill">★ ' + sharedTotalXP().toLocaleString('ko-KR') + ' XP</span>' +
      '</div>';

    h += '<div class="kgh-body" id="kgh-map-body"><div class="kgh-wrap">';
    h += '<div class="kgh-diag-card">' +
      '<div class="kgh-diag-info">' +
      '<p class="kgh-diag-t">나의 급수 레벨 테스트 (40문제)</p>' +
      '<p class="kgh-diag-s">급수별 고난도 20자 풀에서 5문제씩 총 40문항' + esc(placedText) + '</p>' +
      '</div>' +
      '<button type="button" class="kgh-diag-btn" data-kgh-act="start-diag">테스트</button>' +
      '</div>';

    h += '<div class="kgh-chips" role="tablist" aria-label="급수 빠른 이동">';
    DATA.grades.forEach(function (g) {
      var cls = 'kgh-chip' + (String(prog.placedGrade) === String(g.id) ? ' is-placed' : '');
      h += '<button type="button" class="' + cls + '" data-kgh-act="jump" data-gid="' + g.id + '">' + esc(g.name) + '</button>';
    });
    h += '</div>';

    h += '<p style="text-align:center;font-size:12px;color:#686C7E;font-weight:700;margin:0 0 4px">전체 ' + totalStages + '단계 중 ' + doneStages + '단계 완료 · 10자 = 1단계</p>';

    var MW = Math.max(300, Math.min(390, (window.innerWidth || 390) - 8));
    var KX = MW / 390;
    var pts = [], marks = [], y = 44, pxi = 0;
    DATA.grades.forEach(function (g) {
      var sts = stagesOfGrade(g);
      var gDone = sts.filter(function (st) { return !!prog.doneStages[st.id]; }).length;
      var skipped = !!prog.skippedGrades[g.id];
      marks.push({ gid: g.id, name: g.name, color: g.color, gDone: gDone, total: sts.length, skipped: skipped, y: y });
      y += 58;
      var prevChestCid = null;
      sts.forEach(function (st, i) {
        var x = Math.round(XS[pxi % XS.length] * KX); pxi++;
        var blockedByChest = !!(prevChestCid && !isChestClaimed(prevChestCid));
        pts.push({ x: x, y: y + 33, st: st, g: g, sidx: i, skipped: skipped, chestLockCid: blockedByChest ? prevChestCid : null });
        y += 152;
        if ((i + 1) % 5 === 0 && i < sts.length - 1) {
          var nextX = Math.round(XS[pxi % XS.length] * KX);
          var cxChest = Math.round((x + nextX) / 2);
          var cyChest = y + 54;
          var cid = 'hchest_g' + g.id + '_' + (i + 1);
          pts.push({ chest: true, cid: cid, prevId: st.id, x: cxChest, y: cyChest });
          prevChestCid = cid;
          y += 106;
        }
      });
      y += 16;
    });

    var H = y + 60;
    var d = '';
    if (pts.length) {
      d = 'M ' + pts[0].x + ' ' + (pts[0].y - 50) + ' L ' + pts[0].x + ' ' + pts[0].y;
      for (var ri = 1; ri < pts.length; ri++) {
        var pa = pts[ri - 1], pb = pts[ri], my = (pa.y + pb.y) / 2;
        d += ' C ' + pa.x + ' ' + my + ' ' + pb.x + ' ' + my + ' ' + pb.x + ' ' + pb.y;
      }
      d += ' C ' + pts[pts.length - 1].x + ' ' + (pts[pts.length - 1].y + 60) + ' ' + Math.round(70 * KX) + ' ' + (H - 20) + ' ' + Math.round(50 * KX) + ' ' + (H + 40);
    }

    var nodes = '<svg width="' + MW + '" height="' + H + '" viewBox="0 0 ' + MW + ' ' + H + '" aria-hidden="true" style="position:absolute;left:0;top:0"><path d="' + d + '" fill="none" stroke="#E6E3FA" stroke-width="22" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 14"/></svg>';

    var signs = marks.map(function (mk) {
      return '<div class="kgh-lvsign" id="kgh-sec-' + mk.gid + '" style="top:' + mk.y + 'px;background:' + mk.color + '"><i aria-hidden="true"></i><b>' + esc(mk.name) + (mk.skipped ? ' · 진단 완료' : '') + '</b><span class="kgh-lvs-prog">' + mk.gDone + '/' + mk.total + '</span></div>';
    }).join('');

    pts.forEach(function (p) {
      if (p.chest) {
        var cClaimed = isChestClaimed(p.cid);
        var cOpen = !cClaimed && !!prog.doneStages[p.prevId];
        var cMode = cClaimed ? 'claimed' : (cOpen ? 'openable' : 'locked');
        var cAct = cClaimed ? 'chest-claimed' : (cOpen ? 'chest-claim' : 'chest-locked');
        var cAria = cClaimed ? '보물 상자 수령 완료' : (cOpen ? '보물 상자 열기 · 다이아 ' + CHEST_REWARD + '개 받기' : '잠긴 보물 상자 · 앞 단계 완료 필요');
        nodes += '<button type="button" class="kgh-chest is-' + cMode + '" data-kgh-act="' + cAct + '" data-cid="' + esc(p.cid) + '" aria-label="' + cAria + '" style="left:' + (p.x - 32) + 'px;top:' + (p.y - 30) + 'px">' +
          chestImgHTML(cMode) + (cClaimed ? '<span class="kgh-chest-badge" aria-hidden="true">✓</span>' : '') + '</button>';
        return;
      }
      var st = p.st, g = p.g;
      var isDone = !!prog.doneStages[st.id];
      var isCur = (st.id === firstUnfinished);
      var chLock = !!p.chestLockCid && !isDone;
      var Lx = p.x - 36, Tp = p.y - 36;
      var labelTxt = st.order + '단계 (' + st.items.length + '자)';

      if (isDone) {
        // 클리어 시 테두리(링)가 사라지지 않고 완료 색(#E0A100)으로 가득 채워 표시 (보카 기둥 포함 균일 간격 동일)
        nodes += '<span class="kgh-ring-wrap is-done" style="left:' + p.x + 'px;top:' + (p.y + 5.6) + 'px">' + splitRingSVG(1, 1, '#86EFAC') + '</span>';
        nodes += '<button type="button" class="kgh-node is-done" data-kgh-act="open-stage" data-gid="' + g.id + '" data-sidx="' + p.sidx + '" aria-label="' + esc(g.name + ' ' + labelTxt + ' 완료') + '" style="left:' + Lx + 'px;top:' + Tp + 'px;background:#FFC531;box-shadow:0 7px 0 #E0A100;color:#5C3D00">✓</button>';
      } else if (isCur) {
        nodes += '<span class="kgh-ring-wrap" style="left:' + p.x + 'px;top:' + (p.y + 5.6) + 'px">' + splitRingSVG(1, 0, '#86EFAC') + '</span>';
        nodes += '<span class="kgh-bolt-wrap" style="left:' + p.x + 'px;top:' + p.y + 'px">' + lightningSVG() + '</span>';
        nodes += '<button type="button" class="kgh-node is-now" data-kgh-act="toggle-pop" data-gid="' + g.id + '" data-sidx="' + p.sidx + '" data-sid="' + esc(st.id) + '" aria-label="' + esc(g.name + ' ' + labelTxt) + '" style="left:' + Lx + 'px;top:' + Tp + 'px;background:' + g.color + ';box-shadow:0 7px 0 ' + g.dark + '">' + st.order + '</button>';
        var popClosed = (S.popClosedId === String(st.id));
        var arrowLeft = Math.max(20, Math.min(MW - 84, p.x - 34));
        nodes += '<div class="kgh-pop-pos" style="left:24px;right:24px;top:' + (p.y + 72) + 'px;display:' + (popClosed ? 'none' : 'block') + '">' +
          '<div class="kgh-pop' + (popClosed ? ' is-closed' : ' is-open') + '" style="--kgh-pop-origin:' + (arrowLeft + 10) + 'px -14px">' +
          '<span class="kgh-pop-arrow" style="left:' + arrowLeft + 'px"></span>' +
          '<div><span class="kgh-pop-tag">' + esc(g.name + ' · ' + st.order + '단계') + '</span>' +
          '<p class="kgh-pop-title">' + esc(st.items.slice(0, 4).map(function (it) { return it.ch; }).join(' ')) + (st.items.length > 4 ? ' …' : '') + '</p>' +
          '<p class="kgh-pop-sub">' + st.items.length + '자 학습 · 훈음·한자·짝 맞추기</p></div>' +
          '<button type="button" class="kgh-pop-start" data-kgh-act="open-stage" data-gid="' + g.id + '" data-sidx="' + p.sidx + '">시작</button>' +
          '</div></div>';
      } else if (chLock) {
        nodes += '<button type="button" class="kgh-node is-lock" data-kgh-act="chest-lock-msg" aria-label="' + esc(g.name + ' ' + labelTxt + ' 보물상자 개봉 후 열림') + '" style="left:' + Lx + 'px;top:' + Tp + 'px;background:#E4E5EE;box-shadow:0 7px 0 #CFD1DD;color:#9EA2B3">🔒</button>';
      } else {
        nodes += '<button type="button" class="kgh-node' + (p.skipped ? ' is-skip' : '') + '" data-kgh-act="open-stage" data-gid="' + g.id + '" data-sidx="' + p.sidx + '" aria-label="' + esc(g.name + ' ' + labelTxt) + '" style="left:' + Lx + 'px;top:' + Tp + 'px;background:' + (p.skipped ? '#C7D2FE' : g.color) + ';box-shadow:0 7px 0 ' + (p.skipped ? '#93A3F8' : g.dark) + (p.skipped ? ';color:#312E81' : '') + '">' + st.order + '</button>';
      }
    });

    h += '<div class="kgh-mapwrap" style="width:' + MW + 'px;height:' + H + 'px">' + signs + nodes + '</div>';
    h += '</div></div>';
    return h;
  }

  function renderQuiz() {
    var st = S.steps[S.idx];
    var pct = S.steps.length ? Math.round(((S.idx + (S.fb ? 1 : 0)) / S.steps.length) * 100) : 0;
    var title = S.mode === 'diag' ? '40문제 레벨 테스트' : (S.gradeId + '급 · ' + (S.stageIdx + 1) + '단계');
    var h = '<div class="kgh-hdr">' +
      '<button type="button" class="kgh-back" data-kgh-act="to-map" aria-label="길로 돌아가기">←</button>' +
      '<div class="kgh-hdr-title">' + esc(title) + ' (' + (S.idx + 1) + '/' + S.steps.length + ')</div>' +
      '<span class="kgh-hdr-pill">연속 ' + S.combo + '</span>' +
      '</div>';

    h += '<div class="kgh-body"><div class="kgh-qwrap">';
    h += '<div class="kgh-prog-bar"><div class="kgh-prog-fill" style="width:' + pct + '%"></div></div>';

    if (st.kind === 'morph') {
      h += '<div class="kgh-qcard">' +
        '<span class="kgh-tag">부수 개념 · ' + esc(st.rad.name) + '</span>' +
        '<div class="kgh-rad-box">' + st.rad.svg + '</div>' +
        '<div class="kgh-big-ch">' + esc(st.item.ch) + '</div>' +
        '<p class="kgh-qtitle">' + esc(st.item.hun + ' ' + st.item.eum) + '</p>' +
        '<p class="kgh-qsub">부수: ' + esc(st.item.radical + ' (' + st.item.radMean + ')') + ' · 총 ' + (st.item.totalStrokes || '-') + '획</p>' +
        '</div>';
    } else if (st.kind === 'mean' || st.kind === 'diag') {
      var askChar = (st.kind === 'diag' && st.charMode);
      h += '<div class="kgh-qcard">' +
        '<span class="kgh-tag">' + (st.kind === 'diag' ? ('진단 · ' + st.gradeId + '급 수준') : '훈·음 고르기') + '</span>' +
        (askChar
          ? '<p class="kgh-qtitle" style="font-size:24px;margin:18px 0">' + esc(st.item.hun + ' ' + st.item.eum) + '</p><p class="kgh-qsub">알맞은 한자를 고르세요.</p>'
          : '<div class="kgh-big-ch">' + esc(st.item.ch) + '</div><p class="kgh-rad-chip">부수: ' + esc(st.item.radical || '-') + (S.fb && st.item.radMean ? ' (' + esc(st.item.radMean) + ')' : '') + ' · 총 ' + (st.item.totalStrokes || '-') + '획</p><p class="kgh-qsub">알맞은 훈·음을 고르세요.</p>') +
        '</div><div class="kgh-opts' + (st.kind === 'mean' ? ' is-grid2' : '') + '">';
      st.opts.forEach(function (o, oi) {
        var cls = 'kgh-opt';
        if (S.fb) {
          if (o.ch === st.answer) cls += ' is-ok';
          else if (S.picked === oi) cls += ' is-no';
        } else if (S.picked === oi) {
          cls += ' is-sel';
        }
        h += '<button type="button" class="' + cls + '" data-kgh-act="pick-opt" data-oi="' + oi + '"' + (S.fb ? ' disabled' : '') + (askChar ? ' style="font-size:24px;text-align:center"' : '') + '>' + esc(o.label) + '</button>';
      });
      h += '</div>';
    } else if (st.kind === 'grid6') {
      h += '<div class="kgh-qcard">' +
        '<span class="kgh-tag">한자 찾기 (3개 선택)</span>' +
        '<p class="kgh-qtitle">' + esc(st.prompt) + '</p>' +
        '<p class="kgh-qsub">해당하는 한자 3개를 모두 고르세요.</p>' +
        '</div><div class="kgh-grid6">';
      var tSet = {};
      st.targets.forEach(function (t) { tSet[t.ch] = true; });
      st.cells.forEach(function (c, ci) {
        var cls = 'kgh-cell';
        var selected = S.sel3.indexOf(ci) >= 0;
        if (S.fb) {
          if (tSet[c.ch]) cls += ' is-ok';
          else if (selected) cls += ' is-no';
        } else if (selected) {
          cls += ' is-sel';
        }
        h += '<button type="button" class="' + cls + '" data-kgh-act="toggle-g6" data-ci="' + ci + '"' + (S.fb ? ' disabled' : '') + '>' + esc(c.ch) + '</button>';
      });
      h += '</div>';
    } else if (st.kind === 'match') {
      h += '<div class="kgh-qcard">' +
        '<span class="kgh-tag">4쌍 짝 맞추기</span>' +
        '<p class="kgh-qtitle">한자와 알맞은 훈·음을 짝지어 보세요</p>' +
        '</div><div class="kgh-match-grid">';
      for (var mi = 0; mi < st.pairs.length; mi++) {
        var lp = st.pairs[mi];
        var rp = st.right[mi];
        var lDone = !!S.matchDone[lp.ch];
        var rDone = !!S.matchDone[rp.ch];
        var lCls = 'kgh-mcell is-ch' + (lDone ? ' is-done' : (S.matchLeft === lp.ch ? ' is-sel' : ''));
        var rCls = 'kgh-mcell is-hm' + (rDone ? ' is-done' : (S.matchErr === rp.ch ? ' is-err' : ''));
        h += '<button type="button" class="' + lCls + '" data-kgh-act="match-l" data-ch="' + esc(lp.ch) + '"' + (lDone ? ' disabled' : '') + '>' + esc(lp.ch) + '</button>';
        h += '<button type="button" class="' + rCls + '" data-kgh-act="match-r" data-ch="' + esc(rp.ch) + '"' + (rDone ? ' disabled' : '') + '>' + esc(rp.hun + ' ' + rp.eum) + '</button>';
      }
      h += '</div>';
    }

    h += '</div></div>';

    var barCls = 'kgh-cta-bar' + (S.fb ? (S.fb.ok ? ' is-ok' : ' is-no') : '');
    var btnLbl = '확인';
    var dis = false;
    if (st.kind === 'morph') btnLbl = '다음으로';
    else if (S.fb) btnLbl = (S.idx >= S.steps.length - 1) ? '결과 보기' : '계속하기';
    else if (st.kind === 'mean' || st.kind === 'diag') dis = (S.picked === null);
    else if (st.kind === 'grid6') dis = (S.sel3.length !== 3);
    else if (st.kind === 'match') { var allM = Object.keys(S.matchDone).length >= st.pairs.length; dis = !allM; btnLbl = allM ? ((S.idx >= S.steps.length - 1) ? '결과 보기' : '계속하기') : '계속하기'; }

    h += '<div class="' + barCls + '">' +
      (S.fb ? '<p class="kgh-fb-msg">' + esc(S.fb.msg) + '</p>' : '') +
      '<button type="button" class="kgh-cta" data-kgh-act="submit-step"' + (dis ? ' disabled' : '') + '>' + btnLbl + '</button>' +
      '</div>';
    return h;
  }

  function renderResult() {
    var pct = S.pct;
    var stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
    var title = pct === 100 ? '완벽해요!' : pct >= 90 ? '아주 좋아요!' : pct >= 80 ? '잘했어요!' : pct >= 50 ? '조금만 더!' : '다시 해 봐요';
    var secs = Math.max(0, Math.floor(((S.endedAt || Date.now()) - (S.startedAt || Date.now())) / 1000));
    var mm = Math.floor(secs / 60);
    var ss = secs % 60;
    var timeStr = mm + ':' + (ss < 10 ? '0' : '') + ss;
    var totalEarned = (S.xpEarned || 0) + (S.bonusXP || 0);
    var nx = nextHanjaStageInfo(S.gradeId, S.stageIdx);
    var starRow = [0, 1, 2].map(function (i) {
      var filled = i < stars;
      return '<span class="kgh-rstar' + (filled ? ' is-on' : '') + '" aria-hidden="true">' + (filled ? '★' : '☆') + '</span>';
    }).join('');
    var ruleMsg = S.redo
      ? '통과한 단계를 다시 풀어 XP는 20%만 받았어요.'
      : (S.passed ? '80점을 넘어서 통과했어요! 보카와 XP·리그·다이아가 함께 적립돼요.' : '80점 이상이면 통과해서 다음 단계가 열려요.');
    var h = '<div class="kgh-hdr">' +
      '<button type="button" class="kgh-back" data-kgh-act="to-map" aria-label="길로 돌아가기">←</button>' +
      '<div class="kgh-hdr-title">' + esc(S.gradeId + '급 · ' + (S.stageIdx + 1) + '단계 결과') + '</div>' +
      '<span class="kgh-hdr-pill">★ ' + sharedTotalXP().toLocaleString('ko-KR') + ' XP</span>' +
      '</div>';
    h += '<div class="kgh-body"><div class="kgh-res-wrap">' +
      '<div class="kgh-rhero' + (pct >= 70 ? ' is-win' : '') + '">' +
        '<img class="kgh-res-mascot" src="img/mg/panda.webp" alt="판다 마스코트" onerror="this.style.display=\'none\'"/>' +
        '<span class="kgh-res-score">' + pct + '점</span>' +
      '</div>' +
      '<div class="kgh-rstars" role="img" aria-label="별 ' + stars + '개">' + starRow + '</div>' +
      '<h1 class="kgh-rtitle">' + title + '</h1>' +
      '<p class="kgh-rsub">' + esc(S.gradeId + '급 · ' + (S.stageIdx + 1) + '단계 · 정답 ' + S.correct + '/' + S.totalQ) + '</p>' +
      (S.maxCombo >= 2 ? '<p class="kgh-rstreak">🔥 ' + S.maxCombo + '번 연속 정답</p>' : '') +
      '<div class="kgh-rstats">' +
        '<div class="kgh-rstat"><span class="kgh-rs-ic" style="background:#FFF4D6;color:#9D6700">⚡</span><p class="kgh-rs-lbl">얻은 XP</p><p class="kgh-rs-val" style="color:#9D6700">+' + totalEarned + '</p></div>' +
        '<div class="kgh-rstat"><span class="kgh-rs-ic" style="background:#E4F1FB;color:#1E6FA8">🎯</span><p class="kgh-rs-lbl">정답률</p><p class="kgh-rs-val" style="color:#1E6FA8">' + pct + '%</p></div>' +
        '<div class="kgh-rstat"><span class="kgh-rs-ic" style="background:#E7F8F0;color:#0B7A51">⏱</span><p class="kgh-rs-lbl">걸린 시간</p><p class="kgh-rs-val" style="color:#0B7A51">' + timeStr + '</p></div>' +
      '</div>' +
      (S.bonusXP ? '<p class="kgh-rsub" style="margin-top:8px">문항 +' + S.xpEarned + ' · 완료 보너스 +' + S.bonusXP + ' XP</p>' : '') +
      (S.diaEarned > 0 ? '<p class="kgh-rdia">💎 다이아 +' + S.diaEarned + '</p>' : '') +
      '<p class="kgh-rrule">' + ruleMsg + '</p>' +
      '<div class="kgh-rbtns">' +
        (S.passed && nx
          ? '<button type="button" class="kgh-cta" data-kgh-act="next-stage" data-gid="' + esc(nx.gid) + '" data-sidx="' + nx.sidx + '">다음 단계로 · ' + esc(nx.label) + '</button>'
          : (!S.passed ? '<button type="button" class="kgh-cta" data-kgh-act="retry-stage">다시 도전하기</button>' : '')) +
        '<button type="button" class="kgh-cta kgh-cta-ghost" data-kgh-act="to-map">학습 길로 돌아가기</button>' +
      '</div>' +
      '</div></div>';
    return h;
  }

  function renderDiagResult() {
    var sc = S.correct;
    var rec = gradeFromScore(sc);
    var h = '<div class="kgh-hdr">' +
      '<button type="button" class="kgh-back" data-kgh-act="to-map" aria-label="길로 돌아가기">←</button>' +
      '<div class="kgh-hdr-title">급수 진단 결과</div>' +
      '</div>';
    h += '<div class="kgh-body"><div class="kgh-wrap"><div class="kgh-qcard">' +
      '<span class="kgh-tag">40문제 레벨 테스트 결과</span>' +
      '<p class="kgh-qtitle" style="font-size:28px;margin:10px 0">' + sc + ' / 20</p>' +
      '<p class="kgh-qtitle" style="color:#4E3CC9">추천 시작 급수: <b>' + esc(rec) + '급</b></p>' +
      '<p class="kgh-qsub">시작 버튼을 누르면 이전 급수는 "진단 완료"로 표시되고 언제든 직접 선택해 학습할 수 있습니다.</p>' +
      '<button type="button" class="kgh-cta" style="margin-top:16px" data-kgh-act="apply-placement" data-gid="' + esc(rec) + '">' + esc(rec) + '급부터 시작하기</button>' +
      '<table class="kgh-rule-tbl"><thead><tr><th>정답 수</th><th>추천 급수</th></tr></thead><tbody>';
    PLACEMENT_RULES.forEach(function (r) {
      h += '<tr class="' + (r.grade === rec ? 'is-me' : '') + '"><td>' + r.min + ' ~ ' + r.max + '문항</td><td>' + r.label + '</td></tr>';
    });
    h += '</tbody></table></div></div></div>';
    return h;
  }

  function render() {
    if (S.view === 'closed') {
      if (S.el && S.el.parentNode) S.el.parentNode.removeChild(S.el);
      S.el = null;
      return;
    }
    var el = ensureEl();
    if (S.view === 'map') el.innerHTML = renderMap();
    else if (S.view === 'quiz' || S.view === 'diag') el.innerHTML = renderQuiz();
    else if (S.view === 'result') el.innerHTML = renderResult();
    else if (S.view === 'diagResult') el.innerHTML = renderDiagResult();

    if (S.view === 'map' && S.scrollTarget) {
      var tid = S.scrollTarget;
      S.scrollTarget = null;
      setTimeout(function () {
        var node = el.querySelector('#' + tid);
        if (node && node.scrollIntoView) node.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }

  function startStage(gid, sidx) {
    var g = gradeObj(gid);
    var sts = stagesOfGrade(g);
    var st = sts[sidx];
    if (!st) return;
    S.mode = 'stage';
    S.gradeId = String(gid);
    S.stageIdx = sidx;
    S.stageId = st.id;
    S.steps = buildStageSteps(st);
    S.idx = 0; S.combo = 0; S.maxCombo = 0; S.correct = 0;
    S.totalQ = S.steps.filter(function (x) { return x.kind !== 'morph'; }).length;
    S.xpEarned = 0; S.bonusXP = 0; S.diaEarned = 0; S.startedAt = Date.now(); S.endedAt = 0; S.redo = false; S.passed = false; S.pct = 0; S.picked = null; S.sel3 = []; S.matchLeft = null; S.matchDone = {}; S.matchErr = null; S.matchWrong = 0; S.fb = null;
    S.view = 'quiz';
    render();
  }

  function startDiag() {
    S.mode = 'diag';
    S.steps = buildDiagnosticSteps();
    S.idx = 0; S.combo = 0; S.maxCombo = 0; S.correct = 0; S.totalQ = S.steps.length;
    S.xpEarned = 0; S.picked = null; S.sel3 = []; S.fb = null;
    S.view = 'diag';
    render();
  }

  function handleAction(act, btn) {
    if (act === 'close') { S.view = 'closed'; render(); try { if (typeof window.skDraw === 'function') window.skDraw(); } catch (e) {} return; }
    if (act === 'to-map') { S.view = 'map'; render(); return; }
    if (act === 'start-diag') {
      var dp = loadProg();
      if (dp.diagCompleted || Object.keys(dp.doneStages || {}).length > 0) {
        if (!confirm('40문제 레벨 테스트를 끝까지 완료하면 진행 상황이 새 레벨에 맞게 초기화됩니다. 중도 취소하면 기존 진행은 그대로 보존됩니다. 계속할까요?')) return;
      }
      startDiag();
      return;
    }
    if (act === 'jump') {
      var jg = btn.getAttribute('data-gid');
      var sec = S.el && S.el.querySelector('#kgh-sec-' + jg);
      if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (act === 'toggle-pop') {
      var sid = btn.getAttribute('data-sid');
      if (S.popClosedId === sid) S.popClosedId = null;
      else S.popClosedId = sid;
      render();
      return;
    }
    if (act === 'chest-claim') {
      var cid = btn.getAttribute('data-cid');
      var res = claimChest(cid);
      if (res.ok) toastMsg('보물 상자 오픈! 다이아 +' + res.reward + '개');
      else toastMsg('이미 받은 보물 상자예요.');
      render();
      return;
    }
    if (act === 'chest-claimed') { toastMsg('이미 받은 보물 상자예요.'); return; }
    if (act === 'chest-locked') { toastMsg('앞 단계를 완료하면 열 수 있어요!'); return; }
    if (act === 'chest-lock-msg') { toastMsg('앞의 보물 상자를 열어야 다음 단계가 열려요!'); return; }
    if (act === 'next-stage') {
      startStage(btn.getAttribute('data-gid'), parseInt(btn.getAttribute('data-sidx'), 10) || 0);
      return;
    }
    if (act === 'retry-stage') {
      startStage(S.gradeId, S.stageIdx);
      return;
    }
    if (act === 'open-stage') {
      startStage(btn.getAttribute('data-gid'), parseInt(btn.getAttribute('data-sidx'), 10) || 0);
      return;
    }
    if (act === 'apply-placement') {
      var targetG = btn.getAttribute('data-gid') || '8';
      var order = ['8', '7', '6', '5', '4', '3', '2', '1'];
      var prog = loadProg();
      prog.placedGrade = targetG;
      prog.lastScore = S.correct;
      prog.diagCompleted = true;
      prog.diagPrompted = true;
      prog.lastTotal = 40;
      prog.doneStages = {};
      prog.lastAt = Date.now();
      prog.skippedGrades = {};
      var tPos = order.indexOf(String(targetG));
      for (var i = 0; i < tPos; i++) prog.skippedGrades[order[i]] = true;
      saveProg(prog);
      S.scrollTarget = 'kgh-sec-' + targetG;
      S.view = 'map';
      render();
      return;
    }
    if (act === 'pick-opt') {
      if (S.fb) return;
      S.picked = parseInt(btn.getAttribute('data-oi'), 10);
      render();
      return;
    }
    if (act === 'toggle-g6') {
      if (S.fb) return;
      var ci = parseInt(btn.getAttribute('data-ci'), 10);
      var pos = S.sel3.indexOf(ci);
      if (pos >= 0) S.sel3.splice(pos, 1);
      else if (S.sel3.length < 3) S.sel3.push(ci);
      render();
      return;
    }
    if (act === 'match-l') {
      S.matchLeft = btn.getAttribute('data-ch');
      S.matchErr = null;
      render();
      return;
    }
    if (act === 'match-r') {
      var rch = btn.getAttribute('data-ch');
      if (!S.matchLeft) return;
      if (S.matchLeft === rch) {
        S.matchDone[rch] = true;
        S.matchLeft = null;
        S.matchErr = null;
        if (Object.keys(S.matchDone).length >= S.steps[S.idx].pairs.length) {
          S.combo++;
          if (S.combo > S.maxCombo) S.maxCombo = S.combo;
          S.correct++;
          S.fb = { ok: true, msg: '모두 정확하게 맞혔어요!' };
        }
      } else {
        S.matchErr = rch;
        S.matchWrong++;
        S.combo = 0;
      }
      render();
      return;
    }
    if (act === 'submit-step') {
      var st = S.steps[S.idx];
      if (!st) return;
      if (st.kind === 'morph' || S.fb) {
        if (S.idx >= S.steps.length - 1) {
          if (S.mode === 'diag') {
            S.view = 'diagResult';
          } else {
            var p = ensureProgShape(loadProg());
            S.endedAt = Date.now();
            S.pct = S.totalQ ? Math.round((S.correct / S.totalQ) * 100) : 100;
            S.passed = (S.pct >= 80);
            S.redo = !!p.doneStages[S.stageId];
            var prevBest = p.bestScores[S.stageId] || 0;
            if (S.pct > prevBest) p.bestScores[S.stageId] = S.pct;
            var rawGain = 10 + S.correct * 3;
            if (S.redo) {
              S.xpEarned = Math.max(1, Math.round(rawGain * 0.2));
              S.bonusXP = 0;
            } else {
              S.xpEarned = rawGain;
              S.bonusXP = S.passed ? 20 : 0;
              if (S.passed) p.doneStages[S.stageId] = true;
            }
            saveProg(p);
            S.diaEarned = grantSharedXP(S.xpEarned + S.bonusXP);
            S.view = 'result';
          }
          render();
          return;
        }
        S.idx++;
        S.picked = null; S.sel3 = []; S.matchLeft = null; S.matchDone = {}; S.matchErr = null; S.fb = null;
        render();
        return;
      }
      if (st.kind === 'mean' || st.kind === 'diag') {
        var chosen = st.opts[S.picked];
        var ok = !!(chosen && chosen.ch === st.answer);
        if (ok) { S.correct++; S.combo++; if (S.combo > S.maxCombo) S.maxCombo = S.combo; }
        else { S.combo = 0; }
        S.fb = {
          ok: ok,
          msg: ok ? '정답이에요! (' + st.item.ch + ' · ' + st.item.hun + ' ' + st.item.eum + ')' : '정답: ' + st.item.ch + ' · ' + st.item.hun + ' ' + st.item.eum
        };
        render();
        return;
      }
      if (st.kind === 'grid6') {
        var tSet = {};
        st.targets.forEach(function (t) { tSet[t.ch] = true; });
        var allOk = S.sel3.length === 3 && S.sel3.every(function (idx) { return !!tSet[st.cells[idx].ch]; });
        if (allOk) { S.correct++; S.combo++; if (S.combo > S.maxCombo) S.maxCombo = S.combo; }
        else { S.combo = 0; }
        S.fb = {
          ok: allOk,
          msg: allOk ? '3개 모두 정확해요!' : '정답: ' + st.targets.map(function (t) { return t.ch; }).join(', ')
        };
        render();
      }
    }
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.kgh-ov button, [data-kgh-open]') : null;
    if (b && !b.disabled) buzz('tap');
  }, true);

  document.addEventListener('click', function (e) {
    var openBtn = e.target && e.target.closest ? e.target.closest('[data-kgh-open]') : null;
    if (openBtn) {
      e.preventDefault();
      S.view = 'map';
      var prog = loadProg();
      if (prog.placedGrade) S.scrollTarget = 'kgh-sec-' + prog.placedGrade;
      render();
      return;
    }
    var actBtn = e.target && e.target.closest ? e.target.closest('[data-kgh-act]') : null;
    if (actBtn && S.el && S.el.contains(actBtn)) {
      e.preventDefault();
      handleAction(actBtn.getAttribute('data-kgh-act'), actBtn);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && S.view !== 'closed') {
      S.view = 'closed';
      render();
    }
  });

  window.KGHanja = {
    open: function () { S.view = 'map'; var p = loadProg(); if (p.placedGrade) S.scrollTarget = 'kgh-sec-' + p.placedGrade; render(); },
    close: function () { S.view = 'closed'; render(); },
    buildDiagnosticSteps: buildDiagnosticSteps,
    buildStageSteps: buildStageSteps,
    gradeFromScore: gradeFromScore,
    stagesOfGrade: stagesOfGrade,
    sharedTotalXP: sharedTotalXP,
    migrateLegacyHanjaXP: migrateLegacyHanjaXP,
    hardPoolOfGrade: hardPoolOfGrade,
    radicalSVGFor: radicalSVGFor,
    buzz: buzz
  };
})();
