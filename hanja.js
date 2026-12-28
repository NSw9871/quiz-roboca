/* === 퀴즈로보카 한국어문회 8급~1급(3,500자) 이어진 학습 길 + 20문항 급수 진단 === */
/* 네임스페이스: vkq_v1.hanja.* 단독 격리 */
(function () {
  'use strict';
  var STORE_KEY = 'vkq_v1.hanja.progress';
  var DATA = window.KGHanjaData || { manifest: {}, radicals: {}, grades: [] };
  var STAGE_SIZE = (DATA.manifest && DATA.manifest.stageSize) || 10;

  var PLACEMENT_RULES = [
    { min: 0, max: 3, grade: '8', label: '8급' },
    { min: 4, max: 6, grade: '7', label: '7급' },
    { min: 7, max: 9, grade: '6', label: '6급' },
    { min: 10, max: 12, grade: '5', label: '5급' },
    { min: 13, max: 14, grade: '4', label: '4급' },
    { min: 15, max: 16, grade: '3', label: '3급' },
    { min: 17, max: 18, grade: '2', label: '2급' },
    { min: 19, max: 20, grade: '1', label: '1급' }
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
    picked: null,
    sel3: [],
    matchLeft: null,
    matchDone: {},
    matchErr: null,
    matchWrong: 0,
    fb: null,
    placedRes: null,
    el: null,
    scrollTarget: null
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
    var cx = 50, cy = 50, r = 43, gap = n === 1 ? 0 : 12;
    var step = 360 / n, out = '';
    for (var i = 0; i < n; i++) {
      var a0 = -90 + i * step + gap / 2, a1 = -90 + (i + 1) * step - gap / 2;
      var r0 = a0 * Math.PI / 180, r1 = a1 * Math.PI / 180;
      var x0 = (cx + r * Math.cos(r0)).toFixed(2), y0 = (cy + r * Math.sin(r0)).toFixed(2);
      var x1 = (cx + r * Math.cos(r1)).toFixed(2), y1 = (cy + r * Math.sin(r1)).toFixed(2);
      var lg = (a1 - a0) > 180 ? 1 : 0;
      var stroke = i < d ? (col || '#6B5BEF') : '#DFE2EE';
      out += '<path d="M ' + x0 + ' ' + y0 + ' A ' + r + ' ' + r + ' 0 ' + lg + ' 1 ' + x1 + ' ' + y1 + '" fill="none" stroke="' + stroke + '" stroke-width="6.5" stroke-linecap="round"/>';
    }
    return '<svg class="kgh-ring-svg" viewBox="0 0 100 100" width="96" height="96" aria-hidden="true">' + out + '</svg>';
  }
  function lightningSVG() {
    return '<svg class="kgh-bolt-svg" viewBox="0 0 96 96" width="92" height="92" aria-hidden="true">' +
      '<path class="kgh-bolt-path" d="M 0 54 L 18 40 L 28 50 L 48 28 L 62 42 L 78 26 L 96 42" fill="none" stroke="#5CE1FF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path class="kgh-bolt-path" d="M 2 30 L 22 44 L 34 36 L 52 58 L 68 48 L 84 68 L 96 60" fill="none" stroke="#8CEEFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
  }

  /* 단계 퀴즈 생성: 해당 단계의 모든 한자(최대 10자)가 최소 1회 이상 반드시 출제됨 */
  function buildStageSteps(st) {
    var items = st.items;
    var pool = allPool(st.gradeId);
    var steps = [];
    // 1. 부수 개념 카드 (첫 1자, SVG 있을 때)
    var first = items[0];
    if (first && DATA.radicals && DATA.radicals[first.radical]) {
      steps.push({ kind: 'morph', item: first, rad: DATA.radicals[first.radical] });
    }
    // 2. 모든 한자를 최소 1회 이상 출제 (mean 훈음 고르기 + grid6 한자 찾기 + match 4쌍)
    items.forEach(function (it, idx) {
      if (idx < 6 || items.length <= 4) {
        var dist = pickDistractors(it, pool, 2);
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
        var d2 = pickDistractors(it, pool, 2);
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

  /* 20문제 급수 진단(배치) 테스트: 8급~1급 계층 추출 */
  function buildDiagnosticSteps() {
    var quotas = [
      { gid: '8', n: 3 }, { gid: '7', n: 3 }, { gid: '6', n: 3 }, { gid: '5', n: 3 },
      { gid: '4', n: 2 }, { gid: '3', n: 2 }, { gid: '2', n: 2 }, { gid: '1', n: 2 }
    ];
    var steps = [];
    var used = {};
    quotas.forEach(function (q, qi) {
      var g = gradeObj(q.gid);
      if (!g) return;
      var pool = allPool(q.gid);
      var picks = shuffle(g.items || []).filter(function (x) { if (used[x.ch]) return false; used[x.ch] = true; return true; }).slice(0, q.n);
      picks.forEach(function (it, idx) {
        var dist = pickDistractors(it, pool, 3);
        var isCharMode = ((qi + idx) % 2 === 1);
        var opts = shuffle([it].concat(dist)).map(function (x) {
          return { label: isCharMode ? x.ch : (x.hun + ' ' + x.eum), ch: x.ch };
        });
        steps.push({
          kind: 'diag',
          gradeId: q.gid,
          item: it,
          charMode: isCharMode,
          opts: opts,
          answer: it.ch
        });
      });
    });
    return steps.slice(0, 20);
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
    var placedText = prog.placedGrade ? (' · 최근 진단: ' + prog.placedGrade + '급 (' + (prog.lastScore || 0) + '/20)') : '';

    var h = '<div class="kgh-hdr">' +
      '<button type="button" class="kgh-back" data-kgh-act="close" aria-label="닫기">←</button>' +
      '<div class="kgh-hdr-title">한자 학습 길 · ' + totChars.toLocaleString('ko-KR') + '자</div>' +
      '<span class="kgh-hdr-pill">★ ' + (prog.xp || 0).toLocaleString('ko-KR') + ' XP</span>' +
      '</div>';

    h += '<div class="kgh-body" id="kgh-map-body"><div class="kgh-wrap">';
    h += '<div class="kgh-diag-card">' +
      '<div class="kgh-diag-info">' +
      '<p class="kgh-diag-t">나의 급수 확인하기 (20문제 테스트)</p>' +
      '<p class="kgh-diag-s">8급~1급 전 범위 계층 추출 진단' + esc(placedText) + '</p>' +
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

    var xs = [50, 74, 82, 74, 50, 26, 18, 26]; // % width
    DATA.grades.forEach(function (g) {
      var sts = stagesOfGrade(g);
      var gDone = sts.filter(function (st) { return !!prog.doneStages[st.id]; }).length;
      var skipped = !!prog.skippedGrades[g.id];
      h += '<div class="kgh-sec-banner" id="kgh-sec-' + g.id + '" style="background:' + g.color + '">' +
        '<div class="kgh-sec-left">' +
        '<p class="kgh-sec-name">' + esc(g.name) + (skipped ? '<span class="kgh-sec-badge">진단 완료</span>' : '') + '</p>' +
        '<p class="kgh-sec-sub">신규 ' + g.newCount + '자 (누적 ' + g.cumCount.toLocaleString('ko-KR') + '자) · ' + esc(g.sub) + '</p>' +
        '</div>' +
        '<span class="kgh-sec-prog">' + gDone + '/' + sts.length + '단계</span>' +
        '</div>';

      var rowH = 98;
      var roadH = sts.length * rowH + 24;
      h += '<div class="kgh-road" style="height:' + roadH + 'px">';
      sts.forEach(function (st, i) {
        var cx = xs[i % xs.length];
        var cy = i * rowH + 54;
        var isDone = !!prog.doneStages[st.id];
        var isCur = (st.id === firstUnfinished);
        var cls = 'kgh-node' + (isDone ? ' is-done' : (skipped ? ' is-skip' : ''));
        var labelTxt = st.order + '단계 (' + st.items.length + '자)';
        h += '<div class="kgh-node-wrap" style="left:' + cx + '%;top:' + cy + 'px">';
        if (isCur) {
          h += splitRingSVG(4, isDone ? 4 : 0, g.color);
          h += lightningSVG();
        }
        h += '<button type="button" class="' + cls + '" data-kgh-act="open-stage" data-gid="' + g.id + '" data-sidx="' + i + '" aria-label="' + esc(g.name + ' ' + labelTxt) + '"' + (isDone || skipped ? '' : ' style="background:' + g.color + ';box-shadow:0 6px 0 ' + g.dark + '"') + '>' +
          (isDone ? '✓' : st.order) +
          '</button>';
        h += '<span class="kgh-node-lbl">' + esc(st.order + '단계') + '</span>';
        h += '</div>';
      });
      h += '</div>';
    });

    h += '</div></div>';
    return h;
  }

  function renderQuiz() {
    var st = S.steps[S.idx];
    var pct = S.steps.length ? Math.round(((S.idx + (S.fb ? 1 : 0)) / S.steps.length) * 100) : 0;
    var title = S.mode === 'diag' ? '20문제 급수 진단' : (S.gradeId + '급 · ' + (S.stageIdx + 1) + '단계');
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
          : '<div class="kgh-big-ch">' + esc(st.item.ch) + '</div><p class="kgh-qsub">알맞은 훈·음을 고르세요.</p>') +
        '</div><div class="kgh-opts">';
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
    else if (st.kind === 'match') { dis = Object.keys(S.matchDone).length < st.pairs.length; btnLbl = '다음으로'; }

    h += '<div class="' + barCls + '">' +
      (S.fb ? '<p class="kgh-fb-msg">' + esc(S.fb.msg) + '</p>' : '') +
      '<button type="button" class="kgh-cta" data-kgh-act="submit-step"' + (dis ? ' disabled' : '') + '>' + btnLbl + '</button>' +
      '</div>';
    return h;
  }

  function renderResult() {
    var acc = S.totalQ ? Math.round((S.correct / S.totalQ) * 100) : 100;
    var h = '<div class="kgh-hdr">' +
      '<button type="button" class="kgh-back" data-kgh-act="to-map" aria-label="길로 돌아가기">←</button>' +
      '<div class="kgh-hdr-title">학습 완료</div>' +
      '</div>';
    h += '<div class="kgh-body"><div class="kgh-wrap"><div class="kgh-qcard">' +
      '<span class="kgh-tag">' + esc(S.gradeId + '급 · ' + (S.stageIdx + 1) + '단계 완료') + '</span>' +
      '<div class="kgh-big-ch">🎉</div>' +
      '<p class="kgh-qtitle">정확도 ' + acc + '% · +' + S.xpEarned + ' XP</p>' +
      '<p class="kgh-qsub">최고 연속 정답 ' + S.maxCombo + '회</p>' +
      '<button type="button" class="kgh-cta" style="margin-top:16px" data-kgh-act="to-map">학습 길로 돌아가기</button>' +
      '</div></div></div>';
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
      '<span class="kgh-tag">20문제 계층 진단 결과</span>' +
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
    S.xpEarned = 0; S.picked = null; S.sel3 = []; S.matchLeft = null; S.matchDone = {}; S.matchErr = null; S.matchWrong = 0; S.fb = null;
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
    if (act === 'close') { S.view = 'closed'; render(); return; }
    if (act === 'to-map') { S.view = 'map'; render(); return; }
    if (act === 'start-diag') { startDiag(); return; }
    if (act === 'jump') {
      var jg = btn.getAttribute('data-gid');
      var sec = S.el && S.el.querySelector('#kgh-sec-' + jg);
      if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
      prog.lastTotal = 20;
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
            var p = loadProg();
            p.doneStages[S.stageId] = true;
            S.xpEarned = 10 + S.correct * 3;
            p.xp = (p.xp || 0) + S.xpEarned;
            saveProg(p);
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
    open: function () { S.view = 'map'; render(); },
    close: function () { S.view = 'closed'; render(); },
    buildDiagnosticSteps: buildDiagnosticSteps,
    buildStageSteps: buildStageSteps,
    gradeFromScore: gradeFromScore,
    stagesOfGrade: stagesOfGrade
  };
})();
