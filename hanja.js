/* === 퀴즈로보카 8급~1급 한자 부수형 퀴즈 (vkq_v1.hanja.* 단독 격리) === */
(function () {
  'use strict';
  var STORE_KEY = 'vkq_v1.hanja.progress';
  var DATA = window.KGHanjaData || { radicals: {}, grades: [] };

  var S = {
    view: 'closed', // closed | grades | quiz | result
    gradeId: '8',
    steps: [],
    idx: 0,
    combo: 0,
    maxCombo: 0,
    correct: 0,
    totalQ: 0,
    startedAt: 0,
    endedAt: 0,
    xpEarned: 0,
    morphed: false,
    picked: null,
    sel3: [],
    checked3: false,
    matchLeft: null,
    matchDone: {},
    matchWrong: 0,
    fb: null,
    el: null
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function loadProg() {
    try {
      var o = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      return (o && typeof o === 'object') ? o : {};
    } catch (e) { return {}; }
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
  function allChars() {
    var out = [];
    DATA.grades.forEach(function (g) {
      g.items.forEach(function (it) { out.push(it); });
    });
    return out;
  }
  function getGrade(id) {
    return DATA.grades.filter(function (g) { return g.id === String(id); })[0] || DATA.grades[0];
  }
  function addSafeXP(n) {
    if (n <= 0) return;
    try { if (typeof window.addXP === 'function') window.addXP(n); } catch (e) {}
    try { if (window.KGLeague && typeof KGLeague.addXP === 'function') KGLeague.addXP(n); } catch (e) {}
  }

  function buildSession(gradeId) {
    var g = getGrade(gradeId);
    var pool = g.items.slice();
    var globalPool = allChars();
    // Pick a featured radical that has an inline SVG and at least 2 chars (or borrow from globalPool)
    var radCounts = {};
    pool.forEach(function (it) {
      if (DATA.radicals[it.radical]) radCounts[it.radical] = (radCounts[it.radical] || 0) + 1;
    });
    var radKeys = Object.keys(radCounts);
    var rad = radKeys.length ? radKeys[Math.floor(Math.random() * radKeys.length)] : '木';
    var radInfo = DATA.radicals[rad] || { name: rad, mean: '글자', svg: '' };

    var matching = pool.filter(function (it) { return it.radical === rad; });
    if (matching.length < 3) {
      globalPool.forEach(function (it) {
        if (matching.length < 3 && it.radical === rad && !matching.some(function (m) { return m.ch === it.ch; })) {
          matching.push(it);
        }
      });
    }
    var pos3 = matching.slice(0, 3);
    var nonMatch = globalPool.filter(function (it) { return it.radical !== rad; });
    var neg3 = shuffle(nonMatch).slice(0, 3);
    var grid6 = shuffle(pos3.concat(neg3));

    // Step 2 distractors for radical meaning
    var allMeans = Object.keys(DATA.radicals).map(function (k) { return DATA.radicals[k].mean; })
      .filter(function (m, i, a) { return m !== radInfo.mean && a.indexOf(m) === i; });
    var meanOpts = shuffle([radInfo.mean].concat(shuffle(allMeans).slice(0, 2)));

    // Step 4 target char (first from featured grade)
    var target = pos3[0] || pool[0];
    var huneum = target.hun + ' ' + target.eum;
    var otherHE = shuffle(globalPool.filter(function (it) { return it.ch !== target.ch; }))
      .map(function (it) { return it.hun + ' ' + it.eum; })
      .filter(function (v, i, a) { return v !== huneum && a.indexOf(v) === i; })
      .slice(0, 2);
    var heOpts = shuffle([huneum].concat(otherHE));

    // Step 5 match 4 pairs (chars <-> hun+eum)
    var matchPool = shuffle(pool).slice(0, 4);
    var matchPairs = matchPool.map(function (it) { return { l: it.ch, r: it.hun + ' ' + it.eum }; });

    return [
      { kind: 'discover', radical: rad, radInfo: radInfo },
      { kind: 'rad-mean', radical: rad, radInfo: radInfo, opts: meanOpts, answer: radInfo.mean },
      { kind: 'grid6', radical: rad, radInfo: radInfo, tiles: grid6, answerSet: pos3.map(function (x) { return x.ch; }) },
      { kind: 'huneum', item: target, opts: heOpts, answer: huneum },
      { kind: 'match', pairs: matchPairs, rightOrder: shuffle(matchPairs.map(function (p) { return p.r; })) }
    ];
  }

  function ensureEl() {
    if (!S.el) {
      S.el = document.createElement('div');
      S.el.id = 'kgh-root';
      S.el.className = 'kgh-ov';
      S.el.setAttribute('role', 'dialog');
      S.el.setAttribute('aria-modal', 'true');
      S.el.setAttribute('aria-label', '한자 퀴즈');
      document.body.appendChild(S.el);
    }
    return S.el;
  }
  function close() {
    S.view = 'closed';
    if (S.el && S.el.parentNode) { S.el.parentNode.removeChild(S.el); S.el = null; }
  }
  function openGrades() {
    S.view = 'grades';
    render();
  }
  function startGrade(gid) {
    S.gradeId = String(gid);
    S.steps = buildSession(S.gradeId);
    S.idx = 0;
    S.combo = 0;
    S.maxCombo = 0;
    S.correct = 0;
    S.totalQ = 4; // steps 2, 3, 4, 5 scored
    S.startedAt = Date.now();
    S.endedAt = 0;
    S.xpEarned = 0;
    resetStepState();
    S.view = 'quiz';
    render();
  }
  function resetStepState() {
    S.morphed = false;
    S.picked = null;
    S.sel3 = [];
    S.checked3 = false;
    S.matchLeft = null;
    S.matchDone = {};
    S.matchWrong = 0;
    S.fb = null;
  }
  function recordHit(ok) {
    if (ok) {
      S.correct += 1;
      S.combo += 1;
      if (S.combo > S.maxCombo) S.maxCombo = S.combo;
    } else {
      S.combo = 0;
    }
  }
  function finishQuiz() {
    S.endedAt = Date.now();
    var pct = Math.round(S.correct / Math.max(1, S.totalQ) * 100);
    S.xpEarned = 15 + S.correct * 5 + (S.maxCombo >= 3 ? 5 : 0);
    addSafeXP(S.xpEarned);
    var prog = loadProg();
    var prev = prog[S.gradeId] || { plays: 0, bestPct: 0, learned: 0 };
    var g = getGrade(S.gradeId);
    prev.plays = (prev.plays || 0) + 1;
    prev.bestPct = Math.max(prev.bestPct || 0, pct);
    prev.learned = Math.min(g.items.length, (prev.learned || 0) + 4);
    prog[S.gradeId] = prev;
    saveProg(prog);
    S.view = 'result';
    render();
  }
  function nextStep() {
    S.idx += 1;
    if (S.idx >= S.steps.length) finishQuiz();
    else { resetStepState(); render(); }
  }

  function render() {
    if (S.view === 'closed') return;
    var el = ensureEl();

    if (S.view === 'grades') {
      var prog = loadProg();
      var totalStored = DATA.grades.reduce(function (a, g) { return a + g.items.length; }, 0);
      var cards = DATA.grades.map(function (g) {
        var p = prog[g.id] || { plays: 0, bestPct: 0, learned: 0 };
        var pct = Math.min(100, Math.round((p.learned || 0) / Math.max(1, g.items.length) * 100));
        var done = pct >= 100;
        return '<button type="button" class="kgh-gcard' + (done ? ' is-done' : '') + '" data-kgh-grade="' + esc(g.id) + '">' +
          '<div class="kgh-gcard-top"><span class="kgh-gname">' + esc(g.name) + '</span><span class="kgh-gbadge">' + (done ? '완료 ✓' : esc(g.label)) + '</span></div>' +
          '<div class="kgh-gmeta">수록 ' + g.items.length + '자 / 어문회 목표 ' + g.goalCount.toLocaleString('ko-KR') + '자<br>진행 ' + pct + '% · 최고 ' + (p.bestPct || 0) + '%</div>' +
          '<div class="kgh-gbar"><i style="width:' + pct + '%"></i></div>' +
        '</button>';
      }).join('');
      el.innerHTML =
        '<div class="kgh-hd"><h2 style="margin:0;font-size:20px;font-weight:900">한자 퀴즈 (8급~1급)</h2><button type="button" class="kgh-close" data-kgh="close" aria-label="닫기" style="margin-left:auto">×</button></div>' +
        '<div class="kgh-body">' +
          '<p style="margin:0 0 12px;font-size:13px;color:#64748B;line-height:1.45">부수 일러스트 변신부터 3개 고르기·훈음·짝 맞추기까지 5단계로 익혀 보세요. (현재 총 <b>' + totalStored + '자</b> 정밀 검수 수록 · 8급 50자 전수)</p>' +
          '<div class="kgh-grade-grid">' + cards + '</div>' +
        '</div>';
    } else if (S.view === 'quiz') {
      var st = S.steps[S.idx];
      var pctW = Math.round(((S.idx + 1) / S.steps.length) * 100);
      var comboHtml = S.combo >= 2 ? '<span class="kgh-combo' + (S.combo >= 5 ? ' is-hot' : '') + '">' + (S.combo >= 5 ? '⚡ ' : '') + '콤보 x' + S.combo + '</span>' : '';
      var body = '';

      if (st.kind === 'discover') {
        body = '<p class="kgh-step-tag">1단계 · 부수 발견</p>' +
          '<h3 class="kgh-q">이 그림이 어떤 부수로 바뀔까요?</h3>' +
          '<button type="button" class="kgh-morph-card" data-kgh="morph">' +
            (S.morphed
              ? '<div class="kgh-morph-ch">' + esc(st.radical) + '</div><div class="kgh-morph-hint"><b>' + esc(st.radInfo.name) + '</b> · 뜻: ' + esc(st.radInfo.mean) + '</div>'
              : '<svg class="kgh-morph-svg" viewBox="0 0 100 100" aria-hidden="true">' + st.radInfo.svg + '</svg><div class="kgh-morph-hint">탭하여 확인하세요!</div>') +
          '</button>' +
          '<button type="button" class="kgh-cta" data-kgh="next"' + (S.morphed ? '' : ' disabled') + '>다음 단계</button>';
      } else if (st.kind === 'rad-mean') {
        body = '<p class="kgh-step-tag">2단계 · 부수 의미</p>' +
          '<h3 class="kgh-q">이 부수의 뜻은 무엇인가요?</h3>' +
          '<div class="kgh-big-ch">' + esc(st.radical) + '</div>' +
          '<div class="kgh-opts">' + st.opts.map(function (o) {
            var cls = 'kgh-opt';
            if (S.picked !== null) {
              if (o === st.answer) cls += ' is-ok';
              else if (o === S.picked) cls += ' is-no';
            }
            return '<button type="button" class="' + cls + '" data-kgh-opt="' + esc(o) + '"' + (S.picked !== null ? ' disabled' : '') + '>' + esc(o) + '</button>';
          }).join('') + '</div>' +
          (S.fb ? '<div class="kgh-fb ' + (S.fb.ok ? 'is-ok' : 'is-no') + '">' + esc(S.fb.msg) + '</div><button type="button" class="kgh-cta" data-kgh="next">다음 단계</button>' : '');
      } else if (st.kind === 'grid6') {
        body = '<p class="kgh-step-tag">3단계 · 부수 포함 한자 찾기</p>' +
          '<h3 class="kgh-q">‘' + esc(st.radical) + '(' + esc(st.radInfo.mean) + ')’ 부수가 들어간 한자 3개를 고르세요.</h3>' +
          '<div class="kgh-grid6">' + st.tiles.map(function (t) {
            var cls = 'kgh-tile';
            var isSel = S.sel3.indexOf(t.ch) >= 0;
            var isAns = st.answerSet.indexOf(t.ch) >= 0;
            if (S.checked3) {
              if (isAns) cls += ' is-ok';
              else if (isSel) cls += ' is-no';
            } else if (isSel) cls += ' is-sel';
            return '<button type="button" class="' + cls + '" data-kgh-tile="' + esc(t.ch) + '"' + (S.checked3 ? ' disabled' : '') + '><span>' + esc(t.ch) + '</span>' + (S.checked3 ? '<small>' + esc(t.hun + ' ' + t.eum) + '</small>' : '') + '</button>';
          }).join('') + '</div>' +
          (S.checked3
            ? '<div class="kgh-fb ' + (S.fb.ok ? 'is-ok' : 'is-no') + '">' + esc(S.fb.msg) + '</div><button type="button" class="kgh-cta" data-kgh="next">다음 단계</button>'
            : '<button type="button" class="kgh-cta" data-kgh="check3"' + (S.sel3.length === 3 ? '' : ' disabled') + '>확인 (' + S.sel3.length + '/3)</button>');
      } else if (st.kind === 'huneum') {
        body = '<p class="kgh-step-tag">4단계 · 훈·음 고르기</p>' +
          '<h3 class="kgh-q">이 한자의 훈과 음은?</h3>' +
          '<div class="kgh-big-ch">' + esc(st.item.ch) + '<div class="kgh-word-hint">힌트: ' + esc(st.item.word) + ' · ' + esc(st.item.wordMean) + '</div></div>' +
          '<div class="kgh-opts">' + st.opts.map(function (o) {
            var cls = 'kgh-opt';
            if (S.picked !== null) {
              if (o === st.answer) cls += ' is-ok';
              else if (o === S.picked) cls += ' is-no';
            }
            return '<button type="button" class="' + cls + '" data-kgh-opt="' + esc(o) + '"' + (S.picked !== null ? ' disabled' : '') + '>' + esc(o) + '</button>';
          }).join('') + '</div>' +
          (S.fb ? '<div class="kgh-fb ' + (S.fb.ok ? 'is-ok' : 'is-no') + '">' + esc(S.fb.msg) + '</div><button type="button" class="kgh-cta" data-kgh="next">다음 단계</button>' : '');
      } else if (st.kind === 'match') {
        var doneCount = Object.keys(S.matchDone).length;
        var allDone = doneCount === st.pairs.length;
        body = '<p class="kgh-step-tag">5단계 · 한자↔훈음 짝 맞추기</p>' +
          '<h3 class="kgh-q">왼쪽 한자와 오른쪽 훈·음을 짝지어 보세요.</h3>' +
          '<div class="kgh-match-cols">' +
            '<div class="kgh-mcol">' + st.pairs.map(function (p) {
              var cls = 'kgh-mbtn' + (S.matchDone[p.l] ? ' is-done' : (S.matchLeft === p.l ? ' is-sel' : ''));
              return '<button type="button" class="' + cls + '" data-kgh-ml="' + esc(p.l) + '"' + (S.matchDone[p.l] ? ' disabled' : '') + ' style="font-size:24px">' + esc(p.l) + '</button>';
            }).join('') + '</div>' +
            '<div class="kgh-mcol">' + st.rightOrder.map(function (r) {
              var matched = st.pairs.some(function (p) { return p.r === r && S.matchDone[p.l]; });
              return '<button type="button" class="kgh-mbtn' + (matched ? ' is-done' : '') + '" data-kgh-mr="' + esc(r) + '"' + (matched ? ' disabled' : '') + '>' + esc(r) + '</button>';
            }).join('') + '</div>' +
          '</div>' +
          (allDone ? '<div class="kgh-fb is-ok">모든 짝을 맞췄어요! (오답 ' + S.matchWrong + '회)</div><button type="button" class="kgh-cta" data-kgh="next">결과 보기</button>' : '');
      }

      el.innerHTML =
        '<div class="kgh-hd"><button type="button" class="kgh-close" data-kgh="grades" aria-label="급수 목록">‹</button><div class="kgh-prog"><i style="width:' + pctW + '%"></i></div>' + comboHtml + '</div>' +
        '<div class="kgh-body">' + body + '</div>';
    } else if (S.view === 'result') {
      var pct = Math.round(S.correct / Math.max(1, S.totalQ) * 100);
      var secs = Math.max(1, Math.floor((S.endedAt - S.startedAt) / 1000));
      el.innerHTML =
        '<div class="kgh-hd"><h2 style="margin:0;font-size:20px;font-weight:900">한자 퀴즈 완료!</h2><button type="button" class="kgh-close" data-kgh="close" aria-label="닫기" style="margin-left:auto">×</button></div>' +
        '<div class="kgh-body" style="text-align:center">' +
          '<div style="font-size:56px;margin:10px 0 4px">🎉</div>' +
          '<h3 style="margin:0;font-size:24px;font-weight:900">' + esc(getGrade(S.gradeId).name) + ' 5단계 클리어!</h3>' +
          (S.maxCombo >= 2 ? '<p style="margin:8px 0 0"><span class="kgh-combo is-hot">⚡ 최고 콤보 x' + S.maxCombo + '</span></p>' : '') +
          '<div class="kgh-res-grid">' +
            '<div class="kgh-rcard"><p>얻은 XP</p><b>+' + S.xpEarned + '</b></div>' +
            '<div class="kgh-rcard"><p>정확도</p><b>' + pct + '%</b></div>' +
            '<div class="kgh-rcard"><p>소요 시간</p><b>' + secs + '초</b></div>' +
          '</div>' +
          '<button type="button" class="kgh-cta" data-kgh-retry="' + esc(S.gradeId) + '">같은 급수 한 번 더</button>' +
          '<button type="button" class="kgh-opt" data-kgh="grades" style="margin-top:10px">다른 급수 고르기</button>' +
        '</div>';
    }
    bind(el);
  }

  function bind(el) {
    el.querySelectorAll('[data-kgh]').forEach(function (b) {
      b.onclick = function () {
        var a = b.getAttribute('data-kgh');
        if (a === 'close') close();
        else if (a === 'grades') openGrades();
        else if (a === 'morph') { S.morphed = true; render(); }
        else if (a === 'next') nextStep();
        else if (a === 'check3') {
          var st = S.steps[S.idx];
          var hit = S.sel3.filter(function (c) { return st.answerSet.indexOf(c) >= 0; }).length;
          var ok = hit === 3;
          S.checked3 = true;
          recordHit(ok);
          S.fb = { ok: ok, msg: ok ? '정답! ‘' + st.radical + '’ 부수 한자 3개를 모두 찾았어요.' : '3개 중 ' + hit + '개를 맞혔어요. 초록색 한자를 확인해 보세요.' };
          render();
        }
      };
    });
    el.querySelectorAll('[data-kgh-grade]').forEach(function (b) {
      b.onclick = function () { startGrade(b.getAttribute('data-kgh-grade')); };
    });
    el.querySelectorAll('[data-kgh-retry]').forEach(function (b) {
      b.onclick = function () { startGrade(b.getAttribute('data-kgh-retry')); };
    });
    el.querySelectorAll('[data-kgh-opt]').forEach(function (b) {
      b.onclick = function () {
        var st = S.steps[S.idx];
        var val = b.getAttribute('data-kgh-opt');
        S.picked = val;
        var ok = val === st.answer;
        recordHit(ok);
        S.fb = { ok: ok, msg: ok ? '정답이에요!' : '정답은 ‘' + st.answer + '’이에요.' };
        render();
      };
    });
    el.querySelectorAll('[data-kgh-tile]').forEach(function (b) {
      b.onclick = function () {
        var ch = b.getAttribute('data-kgh-tile');
        var i = S.sel3.indexOf(ch);
        if (i >= 0) S.sel3.splice(i, 1);
        else if (S.sel3.length < 3) S.sel3.push(ch);
        render();
      };
    });
    el.querySelectorAll('[data-kgh-ml]').forEach(function (b) {
      b.onclick = function () { S.matchLeft = b.getAttribute('data-kgh-ml'); render(); };
    });
    el.querySelectorAll('[data-kgh-mr]').forEach(function (b) {
      b.onclick = function () {
        if (!S.matchLeft) return;
        var r = b.getAttribute('data-kgh-mr');
        var st = S.steps[S.idx];
        var pair = st.pairs.filter(function (p) { return p.l === S.matchLeft; })[0];
        if (pair && pair.r === r) {
          S.matchDone[pair.l] = true;
          S.matchLeft = null;
          if (Object.keys(S.matchDone).length === st.pairs.length) {
            recordHit(S.matchWrong === 0);
          }
        } else {
          S.matchWrong += 1;
          S.matchLeft = null;
        }
        render();
      };
    });
  }

  function ensureEntry() {
    if (document.getElementById('kgh-fab-btn')) return;
    var btn = document.createElement('button');
    btn.id = 'kgh-fab-btn';
    btn.type = 'button';
    btn.className = 'kgh-fab';
    btn.setAttribute('aria-label', '한자 퀴즈 열기');
    btn.innerHTML = '<span class="kgh-fab-ch" aria-hidden="true">漢</span><span>한자 퀴즈</span>';
    btn.onclick = function () { openGrades(); };
    document.body.appendChild(btn);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensureEntry);
  else ensureEntry();

  window.KGHanja = {
    open: openGrades,
    start: startGrade,
    close: close,
    buildSession: buildSession,
    _state: function () { return S; }
  };
})();
