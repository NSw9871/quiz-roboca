/* 퀴즈로보카 - 회차별 모의테스트 탭 (주관식: 뜻 제시 -> 어휘 직접 입력, vkq_v1 전용) */
(function () {
  'use strict';

  var STORAGE_PREFIX = 'vkq_v1.v1.';
  var MOCK_COUNT = 10;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function stripSupAndParens(str) {
    return String(str == null ? '' : str)
      .replace(/\([^)]*\)/g, '')
      .replace(/[¹²³⁴⁵⁶⁷⁸⁹⁰\*]/g, '')
      .trim();
  }

  function normAnswer(str) {
    return stripSupAndParens(str)
      .replace(/[·•.,;:!?\[\]"'“”‘’~]/g, '')
      .replace(/\s+/g, '')
      .toLowerCase();
  }

  function readBest(stageId, r) {
    try { return Number(localStorage.getItem(STORAGE_PREFIX + 'stage.' + stageId + '.t' + r + '.best') || 0); }
    catch (e) { return 0; }
  }

  function isMockUnlocked(stage) {
    var total = stage.tabCount || (stage.rounds ? stage.rounds.length : 3);
    for (var r = 1; r <= total; r++) {
      if (readBest(stage.id, r) < 80) return false;
    }
    return true;
  }

  function getMockBest(stageId) {
    try { return Number(localStorage.getItem(STORAGE_PREFIX + 'mock.' + stageId + '.best') || 0); }
    catch (e) { return 0; }
  }

  function saveMockResult(stageId, pct) {
    try {
      var prev = getMockBest(stageId);
      if (pct > prev) localStorage.setItem(STORAGE_PREFIX + 'mock.' + stageId + '.best', String(pct));
      var runs = Number(localStorage.getItem(STORAGE_PREFIX + 'mock.' + stageId + '.runs') || 0) + 1;
      localStorage.setItem(STORAGE_PREFIX + 'mock.' + stageId + '.runs', String(runs));
    } catch (e) {}
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function parseExp(exp, term) {
    var raw = String(exp || '').trim();
    var ex = '';
    var mEx = raw.match(/\(예:\s*([\s\S]*)\)\s*$/);
    if (mEx) {
      ex = mEx[1].trim();
      raw = raw.slice(0, mEx.index).trim();
    }
    var prefix = term + ':';
    var meaning = raw.indexOf(prefix) === 0 ? raw.slice(prefix.length).trim() : raw;
    if (!meaning) {
      var ci = raw.indexOf(':');
      meaning = ci >= 0 ? raw.slice(ci + 1).trim() : raw;
    }
    return { meaning: meaning, example: ex };
  }

  function buildUniqueVocabPool(stage) {
    var seen = {};
    var pool = [];
    var lists = (stage.rounds && stage.rounds.length)
      ? stage.rounds
      : [stage.items || [], stage.silver || [], stage.gold || [], stage.round4 || [], stage.round5 || []];

    lists.forEach(function (tab) {
      (tab || []).forEach(function (it) {
        var term = String(it.base || '').trim();
        if (!term || seen[term]) return;
        seen[term] = true;
        var parsed = parseExp(it.exp, term);
        var mParen = term.match(/\(([^)]+)\)/);
        var hanjaHint = (mParen && /[\u4e00-\u9fff\uf900-\ufaff]/.test(mParen[1])) ? mParen[1] : '';
        var supHint = /[¹²³⁴⁵⁶⁷⁸⁹⁰]/.test(term) ? '동음이의어 구분' : '';
        var hangulBase = stripSupAndParens(term);
        pool.push({
          term: term,
          answerBase: hangulBase,
          answerNorm: normAnswer(term),
          meaning: parsed.meaning,
          example: parsed.example,
          hanjaHint: hanjaHint,
          supHint: supHint
        });
      });
    });
    return pool;
  }

  function buildMockQuestions(stage) {
    var pool = buildUniqueVocabPool(stage);
    return shuffle(pool).slice(0, Math.min(MOCK_COUNT, pool.length));
  }

  function getActiveStages() {
    var pack = window.KGV2_PACK || {};
    var out = [];
    ['vkq_g7', 'vkq_g8', 'vkq_g9'].forEach(function (k) {
      if (Array.isArray(pack[k])) {
        pack[k].forEach(function (st) { out.push(st); });
      }
    });
    return out;
  }

  function findStage(stageId) {
    var all = getActiveStages();
    for (var i = 0; i < all.length; i++) {
      if (String(all[i].id) === String(stageId)) return all[i];
    }
    return null;
  }

  function startMockTest(stage) {
    var qs = buildMockQuestions(stage);
    if (!qs.length) return;
    var idx = 0, correct = 0, answered = false;

    var ov = document.createElement('div');
    ov.className = 'vkq-mock-ov';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', stage.title + ' 모의테스트');

    function close() {
      if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
      injectMockTabs();
    }

    function renderResult() {
      var pct = Math.round((correct / qs.length) * 100);
      saveMockResult(stage.id, pct);
      var best = getMockBest(stage.id);
      ov.innerHTML =
        '<div class="vkq-mock-card">' +
          '<div class="vkq-mock-head">' +
            '<span class="vkq-mock-badge">주관식 모의테스트 결과</span>' +
            '<button type="button" class="vkq-mock-close" data-act="close" aria-label="닫기">×</button>' +
          '</div>' +
          '<h2 class="vkq-mock-title">' + esc(stage.title) + '</h2>' +
          '<div class="vkq-mock-score">' + esc(pct) + '%</div>' +
          '<p class="vkq-mock-sub">' + esc(qs.length) + '어휘 중 ' + esc(correct) + '개 정답 · 최고 기록 ' + esc(best) + '%</p>' +
          '<p class="vkq-mock-note">모의테스트는 언제든 제한 없이 다시 풀 수 있으며, 매번 랜덤 어휘 10개가 출제됩니다.</p>' +
          '<div class="vkq-mock-actions">' +
            '<button type="button" class="vkq-mock-btn primary" data-act="retry">다시 풀기</button>' +
            '<button type="button" class="vkq-mock-btn" data-act="close">돌아가기</button>' +
          '</div>' +
        '</div>';
      ov.querySelector('[data-act="retry"]').onclick = function () {
        if (ov.parentNode) ov.parentNode.removeChild(ov);
        startMockTest(stage);
      };
      ov.querySelectorAll('[data-act="close"]').forEach(function (b) { b.onclick = close; });
    }

    function renderQ() {
      answered = false;
      var q = qs[idx];
      var pctBar = Math.round((idx / qs.length) * 100);
      var hints = [];
      if (q.hanjaHint) hints.push('한자 힌트: ' + q.hanjaHint);
      if (q.supHint) hints.push(q.supHint);
      hints.push('글자 수: ' + q.answerBase.replace(/\s+/g, '').length + '자');

      ov.innerHTML =
        '<div class="vkq-mock-card">' +
          '<div class="vkq-mock-head">' +
            '<span class="vkq-mock-badge">모의테스트 ' + esc(idx + 1) + ' / ' + esc(qs.length) + ' · 주관식</span>' +
            '<button type="button" class="vkq-mock-close" data-act="close" aria-label="닫기">×</button>' +
          '</div>' +
          '<div class="vkq-mock-bar"><div class="vkq-mock-fill" style="width:' + esc(pctBar) + '%"></div></div>' +
          '<p class="vkq-mock-guide">다음 뜻에 해당하는 어휘를 직접 입력하세요. (어깨번호·한자 생략 가능)</p>' +
          '<div class="vkq-mock-sent">' + esc(q.meaning) + '</div>' +
          '<div class="vkq-mock-hints">' + hints.map(function (h) { return '<span class="vkq-mock-hint">' + esc(h) + '</span>'; }).join('') + '</div>' +
          '<form class="vkq-mock-form" autocomplete="off">' +
            '<input type="text" class="vkq-mock-input" placeholder="어휘 입력..." aria-label="정답 어휘 입력" maxlength="40">' +
            '<button type="submit" class="vkq-mock-btn primary">확인</button>' +
          '</form>' +
          '<div class="vkq-mock-fb" hidden></div>' +
          '<div class="vkq-mock-actions" hidden><button type="button" class="vkq-mock-btn primary" data-act="next">' + (idx + 1 < qs.length ? '다음 문제' : '결과 보기') + '</button></div>' +
        '</div>';

      ov.scrollTop = 0;
      var input = ov.querySelector('.vkq-mock-input');
      var form = ov.querySelector('.vkq-mock-form');
      var nextBtn = ov.querySelector('[data-act="next"]');
      var fb = ov.querySelector('.vkq-mock-fb');
      var actions = ov.querySelector('.vkq-mock-actions');

      setTimeout(function () { try { input.focus(); } catch (e) {} }, 40);
      ov.querySelector('[data-act="close"]').onclick = close;

      nextBtn.onclick = function () {
        idx++;
        if (idx >= qs.length) renderResult();
        else renderQ();
      };

      form.onsubmit = function (e) {
        e.preventDefault();
        if (answered) { nextBtn.click(); return; }
        var userRaw = input.value;
        var userNorm = normAnswer(userRaw);
        if (!userNorm) { input.focus(); return; }
        answered = true;
        input.disabled = true;

        var isOk = (userNorm === q.answerNorm);
        if (isOk) {
          correct++;
          input.classList.add('ok');
        } else {
          input.classList.add('ng');
        }

        var exHtml = q.example ? ('<br><b>예)</b> ' + esc(q.example)) : '';
        fb.hidden = false;
        fb.className = 'vkq-mock-fb ' + (isOk ? 'ok' : 'ng');
        fb.innerHTML =
          '<b>' + (isOk ? '정답입니다!' : '오답입니다. (입력: ' + esc(userRaw.trim()) + ')') + '</b>' +
          '<br><b>표제어:</b> ' + esc(q.term) +
          '<br><b>뜻:</b> ' + esc(q.meaning) + exHtml;
        actions.hidden = false;
        nextBtn.focus();
      };
    }

    document.body.appendChild(ov);
    renderQ();
  }

  function mockLabel(st) {
    var unlocked = isMockUnlocked(st);
    var best = getMockBest(st.id);
    return unlocked
      ? ('모의테스트' + (best ? ' <span>' + esc(best) + '%</span>' : ' <span>주관식</span>'))
      : '모의테스트 (잠김)';
  }

  /* 화면을 다시 그릴 때마다 들어오므로, 이미 붙인 버튼은 내용이 달라졌을 때만 고쳐 쓴다.
     (매번 innerHTML을 다시 쓰면 MutationObserver가 스스로를 다시 불러 끝없이 돈다) */
  function fillMockTab(btn, st) {
    var unlocked = isMockUnlocked(st);
    var labelHtml = mockLabel(st);
    if (btn.getAttribute('data-lh') !== labelHtml) { btn.innerHTML = labelHtml; btn.setAttribute('data-lh', labelHtml); }
    if (btn.disabled === unlocked) btn.disabled = !unlocked;
    btn.classList.toggle('locked', !unlocked);
  }

  function makeMockTab(st, extraStyle) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'vkq-mock-tab';
    if (extraStyle) btn.setAttribute('style', extraStyle);
    btn.onclick = function (e) {
      e.stopPropagation();
      if (!isMockUnlocked(st)) return;
      startMockTest(st);
    };
    fillMockTab(btn, st);
    return btn;
  }

  function injectMockTabs() {
    /* 1) 지금 쓰는 화면(시안 스킨): 회차 시트(.sk-sheet) 안의 '회차 시작' 버튼에서 단계를 찾아 시트 맨 아래에 모의테스트 버튼을 붙인다 */
    var sheets = document.querySelectorAll('.sk-sheet');
    for (var s = 0; s < sheets.length; s++) {
      var sheet = sheets[s];
      var sidS = (window.state && state.sheet && state.sheet.type === 'stage' && state.sheet.stage) ? state.sheet.stage.id : null;
      if (!sidS) { var anchor = sheet.querySelector('[data-id]'); sidS = anchor ? anchor.getAttribute('data-id') : null; }
      if (!sidS) continue;
      var stS = findStage(sidS);
      if (!stS) continue;
      var exS = sheet.querySelector('.vkq-mock-tab');
      if (exS) { fillMockTab(exS, stS); continue; }
      sheet.appendChild(makeMockTab(stS, 'display:flex;justify-content:center;align-self:stretch;width:100%;margin:14px 0 4px;padding:12px 16px;border-radius:16px;font-size:15px;box-sizing:border-box'));
    }
    /* 2) 예전 회차 줄(.rounds 등)이 있으면 그 줄 끝에 붙인다 */
    var rows = document.querySelectorAll('.rounds, .kg-rounds, .rd-rounds');
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      var sid = row.getAttribute('data-stage-id') || (row.parentNode && row.parentNode.getAttribute && row.parentNode.getAttribute('data-id'));
      if (!sid) continue;
      var st = findStage(sid);
      if (!st) continue;
      var existing = row.querySelector('.vkq-mock-tab');
      if (existing) { fillMockTab(existing, st); continue; }
      row.appendChild(makeMockTab(st));
    }
  }

  window.VKQ_MOCK = {
    isMockUnlocked: isMockUnlocked,
    normAnswer: normAnswer,
    buildMockQuestions: buildMockQuestions,
    startMockTest: function (stageId) { var st = findStage(stageId); if (st) startMockTest(st); },
    injectMockTabs: injectMockTabs
  };

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(injectMockTabs, 300);
    var mo = new MutationObserver(function () { injectMockTabs(); });
    if (document.body) mo.observe(document.body, { childList: true, subtree: true });
  });
})();
