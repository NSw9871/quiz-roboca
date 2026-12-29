/* ===== 퀴즈로보카 대화 스토리 (story-20261229, 시범 프로토타입) =====
 * 참고 흐름: 듀오링고 스토리 '잘못된 버스 정류장' — 한 줄씩 누적되는 타임라인 + 중간 미니 퀴즈 4종 + 어휘 뜻풀이 팝오버.
 * 음성 우선순위: audio/story/*.mp3 -> 브라우저 SpeechSynthesis (ko-KR) 폴백.
 */
(function (root) {
  'use strict';

  var GLOSSARY = {
    '설상가상': '눈 위에 서리가 덮인다는 뜻으로, 불행한 일이 거듭 겹침을 이르는 말',
    '모로': '비껴서 또는 대각선으로',
    '자강불식': '스스로 힘써 몸과 마음을 가다듬고 쉬지 않고 노력함',
    '겉치레': '겉만 보기 좋게 꾸미어 드러냄',
    '밍밍하다': '음식 맛이 몹시 싱겁거나 재미·생기가 적다',
    '다문다문': '사이가 조금씩 뜨고 드문드문하게'
  };

  var DEFAULT_STORY = {
    id: 'bus_stop_v1',
    title: '잘못된 버스 정류장 — 어휘 탐험편',
    subtitle: '실제 수록 어휘·고사성어로 읽는 대화 스토리 (시범)',
    steps: [
      {
        id: 's1', kind: 'narr',
        text: '화창한 일요일, 미나와 준호는 국어 전시회에 가려고 한적한 버스 정류장에 모였다. 사람들은 다문다문 서 있을 뿐이다.',
        audio: 'audio/story/s1.mp3'
      },
      {
        id: 's2', kind: 'dlg', speaker: 'mina', name: '미나', avatar: '미',
        text: '드디어 가네! 우리 시험 기간 동안 자강불식하며 공부했잖아. 오늘은 꼭 구경하고 싶어.',
        audio: 'audio/story/s2.mp3'
      },
      {
        id: 's3', kind: 'dlg', speaker: 'jun', name: '준호', avatar: '준',
        text: '응! 어젯밤 먹은 컵라면이 너무 밍밍하다 싶어서 오늘은 맛있는 것도 먹자.',
        audio: 'audio/story/s3.mp3'
      },
      {
        id: 's4', kind: 'narr',
        text: '10시가 지났는데도 버스가 오지 않는다. 하늘까지 흐려지며 비가 한두 방울 떨어지기 시작한다.',
        audio: 'audio/story/s4.mp3'
      },
      {
        id: 'q1', kind: 'quiz_blank',
        prompt: '대화 중 빈칸에 알맞은 고사성어 카드를 탭하세요.',
        before: '버스도 안 오는데 비까지 내리다니, 정말 ',
        after: '이네!',
        answer: '설상가상',
        options: ['설상가상', '겉치레', '모로'],
        xp: 15,
        explain: '불행한 일이 겹칠 때는 “설상가상”을 씁니다.'
      },
      {
        id: 's5', kind: 'dlg', speaker: 'jun', name: '준호', avatar: '준',
        text: '잠깐, 이 시간표 좀 봐. 겉치레로 예쁘게만 만들어 두고 날짜를 안 바꾼 거 아니야?',
        audio: 'audio/story/s5.mp3'
      },
      {
        id: 'q2', kind: 'quiz_choice',
        prompt: '다음에 미나가 이어서 할 말로 가장 자연스러운 것을 고르세요.',
        context: '미나가 스마트폰 지도를 보더니 길 건너편을 가리킨다.',
        options: [
          '저기 봐! 정류장이 길 건너 모로 비껴 있는 곳에 새로 생겼어.',
          '오늘 숙제는 어제 다 끝냈으니까 집에 가자.',
          '이 컵라면은 국물이 너무 싱겁네.'
        ],
        answerIdx: 0,
        xp: 15,
        explain: '길 건너편 새 정류장을 가리키는 상황과 가장 잘 이어지는 말입니다.'
      },
      {
        id: 's6', kind: 'dlg', speaker: 'mina', name: '미나', avatar: '미',
        text: '저기 봐! 정류장이 길 건너 모로 비껴 있는 곳에 새로 생겼어. 저기에 버스가 와 있어!',
        audio: 'audio/story/s6.mp3'
      },
      {
        id: 'q3', kind: 'quiz_ox',
        prompt: '내용이 이야기와 맞으면 맞아요, 틀리면 틀려요를 누르세요.',
        statement: '두 사람이 처음 서 있던 정류장이 새 정류장이었다.',
        answer: false, // 틀려요
        xp: 15,
        explain: '새 정류장은 길 건너 모로 비껴 있는 곳에 있었습니다.'
      },
      {
        id: 's7', kind: 'dlg', speaker: 'teacher', name: '선생님', avatar: '선',
        text: '잘 찾아왔구나! 끝까지 포기하지 않고 확인하는 태도도 바로 자강불식이란다.',
        audio: 'audio/story/s7.mp3'
      },
      {
        id: 'q4', kind: 'quiz_match',
        prompt: '마무리! 이야기 속 어휘와 뜻을 짝지어 보세요.',
        pairs: [
          { word: '설상가상', def: '불행한 일이 거듭 겹침' },
          { word: '모로', def: '비껴서 또는 대각선으로' },
          { word: '겉치레', def: '겉만 보기 좋게 꾸밈' },
          { word: '다문다문', def: '사이가 뜨고 드문드문하게' }
        ],
        xp: 25
      }
    ]
  };

  /* ===== 무료 오디오 재생기 (audio/story/*.mp3 -> SpeechSynthesis 폴백) ===== */
  var activeAudio = null;
  function stopAudio() {
    try {
      if (activeAudio) {
        activeAudio.pause();
        activeAudio.src = '';
        activeAudio = null;
      }
    } catch (e) {}
    try {
      if (root && root.speechSynthesis) root.speechSynthesis.cancel();
    } catch (e) {}
  }

  function speakFallback(text) {
    if (!root || !root.speechSynthesis || !root.SpeechSynthesisUtterance) return;
    try {
      root.speechSynthesis.cancel();
      var u = new root.SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR';
      u.rate = 0.96;
      var voices = (root.speechSynthesis.getVoices && root.speechSynthesis.getVoices()) || [];
      var ko = voices.filter(function (v) { return /ko[-_]?KR/i.test(v.lang || ''); });
      var pref = ko.filter(function (v) { return /google|natural|neural|heami|yuna|sunhi/i.test(v.name || ''); });
      if (pref[0] || ko[0]) u.voice = pref[0] || ko[0];
      root.speechSynthesis.speak(u);
    } catch (e) {}
  }

  var StoryPlayer = {
    play: function (slotUrl, text) {
      stopAudio();
      if (typeof root.Audio === 'function' && slotUrl) {
        var settled = false;
        var a = new root.Audio();
        activeAudio = a;
        var fallback = function () {
          if (settled) return;
          settled = true;
          activeAudio = null;
          speakFallback(text);
        };
        a.preload = 'none';
        a.onerror = fallback;
        a.onended = function () {
          if (!settled) { settled = true; activeAudio = null; }
        };
        try {
          a.src = slotUrl;
          var p = a.play();
          if (p && typeof p.catch === 'function') p.catch(fallback);
          return;
        } catch (e) {
          fallback();
          return;
        }
      }
      speakFallback(text);
    },
    stop: stopAudio
  };

  /* ===== 순수 상태/채점 로직 (Node VM 테스트 가능) ===== */
  function createState(story) {
    var st = story || DEFAULT_STORY;
    return {
      story: st,
      stepIdx: 0, // 현재까지 공개된 마지막 스텝 인덱스
      answered: {}, // stepId -> { ok, firstTry, picked, feedback }
      wrongCount: {}, // stepId -> number
      xp: 0,
      quizTotal: st.steps.filter(function (s) { return s.kind.indexOf('quiz_') === 0; }).length,
      firstTryCorrect: 0,
      finished: false,
      startedAt: Date.now(),
      endedAt: null,
      popoverWord: null,
      showScript: false,
      pairSelWord: null,
      pairSelDef: null,
      pairMatched: {}, // word -> true
      pairDefsOrder: null,
      pairWrongMsg: ''
    };
  }

  function isQuizStep(step) {
    return Boolean(step && step.kind && step.kind.indexOf('quiz_') === 0);
  }

  function canContinue(state) {
    var cur = state.story.steps[state.stepIdx];
    if (!cur) return false;
    if (!isQuizStep(cur)) return true;
    return Boolean(state.answered[cur.id] && state.answered[cur.id].ok);
  }

  function stepNext(state) {
    if (!canContinue(state)) return false;
    if (state.stepIdx + 1 >= state.story.steps.length) {
      state.finished = true;
      state.endedAt = Date.now();
      return true;
    }
    state.stepIdx += 1;
    state.popoverWord = null;
    var nxt = state.story.steps[state.stepIdx];
    if (nxt && nxt.kind === 'quiz_match' && !state.pairDefsOrder) {
      state.pairDefsOrder = nxt.pairs.map(function (p) { return p.def; });
      // 고정 시드 대신 간단한 순환 섞기 (매 실행 일관성·UX)
      if (state.pairDefsOrder.length >= 4) {
        state.pairDefsOrder = [
          state.pairDefsOrder[2],
          state.pairDefsOrder[0],
          state.pairDefsOrder[3],
          state.pairDefsOrder[1]
        ];
      }
    }
    return true;
  }

  function recordQuizResult(state, step, ok, picked, msg) {
    if (state.answered[step.id] && state.answered[step.id].ok) return state.answered[step.id];
    var prevWrong = state.wrongCount[step.id] || 0;
    if (!ok) state.wrongCount[step.id] = prevWrong + 1;
    var firstTry = ok && prevWrong === 0;
    if (ok) {
      state.xp += step.xp || 10;
      if (firstTry) state.firstTryCorrect += 1;
    }
    var rec = { ok: ok, firstTry: firstTry, picked: picked, feedback: msg };
    state.answered[step.id] = rec;
    return rec;
  }

  function answerBlank(state, word) {
    var step = state.story.steps[state.stepIdx];
    if (!step || step.kind !== 'quiz_blank') return null;
    var ok = word === step.answer;
    return recordQuizResult(state, step, ok, word, ok ? ('정답! ' + step.explain) : '조금 아쉬워요. 다시 골라보세요.');
  }

  function answerChoice(state, idx) {
    var step = state.story.steps[state.stepIdx];
    if (!step || step.kind !== 'quiz_choice') return null;
    var ok = Number(idx) === Number(step.answerIdx);
    return recordQuizResult(state, step, ok, Number(idx), ok ? ('정답! ' + step.explain) : '문맥에 더 자연스러운 대사를 골라보세요.');
  }

  function answerOX(state, val) {
    var step = state.story.steps[state.stepIdx];
    if (!step || step.kind !== 'quiz_ox') return null;
    var ok = Boolean(val) === Boolean(step.answer);
    return recordQuizResult(state, step, ok, Boolean(val), ok ? ('정답! ' + step.explain) : '앞 대화를 다시 떠올려 보세요.');
  }

  function pickPair(state, side, value) {
    var step = state.story.steps[state.stepIdx];
    if (!step || step.kind !== 'quiz_match') return null;
    if (side === 'word') {
      if (state.pairMatched[value]) return { status: 'ignored' };
      state.pairSelWord = value;
    } else {
      var already = Object.keys(state.pairMatched).some(function (w) {
        var p = step.pairs.find(function (x) { return x.word === w; });
        return p && p.def === value;
      });
      if (already) return { status: 'ignored' };
      state.pairSelDef = value;
    }
    state.pairWrongMsg = '';

    if (state.pairSelWord && state.pairSelDef) {
      var match = step.pairs.find(function (p) { return p.word === state.pairSelWord; });
      if (match && match.def === state.pairSelDef) {
        state.pairMatched[match.word] = true;
        state.pairSelWord = null;
        state.pairSelDef = null;
        var allDone = step.pairs.every(function (p) { return Boolean(state.pairMatched[p.word]); });
        if (allDone) {
          recordQuizResult(state, step, true, 'all', '모든 어휘를 정확히 짝지었어요!');
        }
        return { status: 'match', allDone: allDone };
      } else {
        state.wrongCount[step.id] = (state.wrongCount[step.id] || 0) + 1;
        state.pairSelWord = null;
        state.pairSelDef = null;
        state.pairWrongMsg = '짝이 맞지 않아요. 다시 눌러보세요.';
        return { status: 'mismatch' };
      }
    }
    return { status: 'selected' };
  }

  function getSummary(state) {
    var acc = state.quizTotal ? Math.round((state.firstTryCorrect / state.quizTotal) * 100) : 100;
    var sec = Math.max(1, Math.round(((state.endedAt || Date.now()) - state.startedAt) / 1000));
    return {
      xp: state.xp,
      accuracy: acc,
      firstTryCorrect: state.firstTryCorrect,
      quizTotal: state.quizTotal,
      seconds: sec
    };
  }

  /* ===== DOM UI ===== */
  var ovEl = null;
  var state = null;

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlightWords(text) {
    var html = esc(text);
    var words = Object.keys(GLOSSARY).sort(function (a, b) { return b.length - a.length; });
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (html.indexOf(w) !== -1) {
        html = html.split(w).join('<button type="button" class="st-hl" data-st-word="' + esc(w) + '">' + esc(w) + '</button>');
      }
    }
    return html;
  }

  function cleanup() {
    StoryPlayer.stop();
    if (ovEl) ovEl.hidden = true;
    state = null;
  }

  function ensureOverlay() {
    if (ovEl) return ovEl;
    ovEl = document.createElement('div');
    ovEl.className = 'st-ov';
    ovEl.id = 'stOverlay';
    ovEl.setAttribute('role', 'dialog');
    ovEl.setAttribute('aria-modal', 'true');
    ovEl.setAttribute('aria-label', '대화 스토리');
    ovEl.hidden = true;
    ovEl.addEventListener('click', onOverlayClick);
    document.body.appendChild(ovEl);
    return ovEl;
  }

  function renderStepHtml(step) {
    if (step.kind === 'narr') {
      return (
        '<div class="st-line st-line-narr">' +
        '<div class="st-text-row" style="width:100%">' +
        '<button type="button" class="st-spk-btn" data-st-spk="' + esc(step.id) + '" aria-label="다시 듣기">🔊</button>' +
        '<span>' + highlightWords(step.text) + '</span>' +
        '</div></div>'
      );
    }
    if (step.kind === 'dlg') {
      return (
        '<div class="st-line st-line-dlg">' +
        '<div class="st-avatar st-avatar-' + esc(step.speaker) + '" aria-hidden="true">' + esc(step.avatar) + '</div>' +
        '<div class="st-bubble">' +
        '<div class="st-speaker-name">' + esc(step.name) + '</div>' +
        '<div class="st-text-row">' +
        '<button type="button" class="st-spk-btn" data-st-spk="' + esc(step.id) + '" aria-label="다시 듣기">🔊</button>' +
        '<span>' + highlightWords(step.text) + '</span>' +
        '</div></div></div>'
      );
    }

    var ans = state.answered[step.id];
    var fbHtml = ans ? '<div class="st-feedback ' + (ans.ok ? 'is-ok' : 'is-wrong') + '">' + esc(ans.feedback) + '</div>' : '';

    if (step.kind === 'quiz_blank') {
      var slotTxt = ans && ans.ok ? step.answer : (ans ? ans.picked : '______');
      var chips = step.options.map(function (opt) {
        var cls = 'st-chip';
        if (ans && ans.picked === opt) cls += ans.ok ? ' is-ok' : ' is-wrong';
        return '<button type="button" class="' + cls + '" data-st-blank="' + esc(opt) + '">' + esc(opt) + '</button>';
      }).join('');
      return (
        '<div class="st-quiz-card">' +
        '<span class="st-quiz-tag">빈칸 낱말 카드</span>' +
        '<div class="st-quiz-q">' + esc(step.prompt) + '</div>' +
        '<div class="st-quiz-ctx">' + esc(step.before) + '<span class="st-blank-slot">' + esc(slotTxt) + '</span>' + esc(step.after) + '</div>' +
        '<div class="st-chips">' + chips + '</div>' + fbHtml +
        '</div>'
      );
    }

    if (step.kind === 'quiz_choice') {
      var opts = step.options.map(function (opt, idx) {
        var cls = 'st-opt';
        if (ans && ans.picked === idx) cls += ans.ok ? ' is-ok' : ' is-wrong';
        return '<button type="button" class="' + cls + '" data-st-choice="' + idx + '">' + esc(opt) + '</button>';
      }).join('');
      return (
        '<div class="st-quiz-card">' +
        '<span class="st-quiz-tag">다음에 이어질 말</span>' +
        '<div class="st-quiz-q">' + esc(step.prompt) + '</div>' +
        '<div class="st-quiz-ctx">' + esc(step.context) + '</div>' +
        '<div class="st-opts">' + opts + '</div>' + fbHtml +
        '</div>'
      );
    }

    if (step.kind === 'quiz_ox') {
      // 원칙: 왼쪽 = 맞아요, 오른쪽 = 틀려요
      var okCls = 'st-ox-btn';
      var noCls = 'st-ox-btn';
      if (ans && ans.picked === true) okCls += ans.ok ? ' is-ok' : ' is-wrong';
      if (ans && ans.picked === false) noCls += ans.ok ? ' is-ok' : ' is-wrong';
      return (
        '<div class="st-quiz-card">' +
        '<span class="st-quiz-tag">내용 일치 OX</span>' +
        '<div class="st-quiz-q">' + esc(step.prompt) + '</div>' +
        '<div class="st-quiz-ctx">' + esc(step.statement) + '</div>' +
        '<div class="st-ox-row">' +
        '<button type="button" class="' + okCls + '" data-st-ox="true">⭕ 맞아요</button>' +
        '<button type="button" class="' + noCls + '" data-st-ox="false">❌ 틀려요</button>' +
        '</div>' + fbHtml +
        '</div>'
      );
    }

    if (step.kind === 'quiz_match') {
      var defs = state.pairDefsOrder || step.pairs.map(function (p) { return p.def; });
      var wBtns = step.pairs.map(function (p) {
        var cls = 'st-pair-btn';
        if (state.pairMatched[p.word]) cls += ' is-done';
        else if (state.pairSelWord === p.word) cls += ' is-sel';
        return '<button type="button" class="' + cls + '" data-st-pw="' + esc(p.word) + '">' + esc(p.word) + '</button>';
      }).join('');
      var dBtns = defs.map(function (d) {
        var matched = step.pairs.some(function (p) { return p.def === d && state.pairMatched[p.word]; });
        var cls = 'st-pair-btn';
        if (matched) cls += ' is-done';
        else if (state.pairSelDef === d) cls += ' is-sel';
        return '<button type="button" class="' + cls + '" data-st-pd="' + esc(d) + '">' + esc(d) + '</button>';
      }).join('');
      var msg = state.pairWrongMsg ? '<div class="st-feedback is-wrong">' + esc(state.pairWrongMsg) + '</div>' : fbHtml;
      return (
        '<div class="st-quiz-card">' +
        '<span class="st-quiz-tag">마무리 짝 맞추기</span>' +
        '<div class="st-quiz-q">' + esc(step.prompt) + '</div>' +
        '<div class="st-pair-grid">' +
        '<div class="st-pair-col">' + wBtns + '</div>' +
        '<div class="st-pair-col">' + dBtns + '</div>' +
        '</div>' + msg +
        '</div>'
      );
    }

    return '';
  }

  function render() {
    if (!state || !ovEl) return;
    if (state.finished) {
      var sum = getSummary(state);
      var scriptHtml = '';
      if (state.showScript) {
        var lines = state.story.steps.filter(function (s) { return s.kind === 'narr' || s.kind === 'dlg'; });
        scriptHtml = '<div class="st-script-box">' + lines.map(renderStepHtml).join('') + '</div>';
      }
      ovEl.innerHTML =
        '<div class="st-top">' +
        '<button type="button" class="st-icon-btn" data-st="home">홈</button>' +
        '<div class="st-prog-wrap"><div class="st-prog-meta"><span>스토리 완료</span><span>100%</span></div>' +
        '<div class="st-prog-bar"><div class="st-prog-fill" style="width:100%"></div></div></div>' +
        '<button type="button" class="st-icon-btn" data-st="close">✕</button>' +
        '</div>' +
        '<div class="st-body">' +
        '<div class="st-end-hero">' +
        '<div style="font-size:40px">🎉</div>' +
        '<div class="st-end-title">대화 스토리 완료!</div>' +
        '<div style="font-size:13px;color:#334155;margin-top:4px">' + esc(state.story.title) + '</div>' +
        '<div class="st-end-stats">' +
        '<div class="st-stat"><b>+' + sum.xp + '</b><span>총 XP</span></div>' +
        '<div class="st-stat"><b>' + sum.accuracy + '%</b><span>정답률</span></div>' +
        '<div class="st-stat"><b>' + sum.seconds + '초</b><span>소요 시간</span></div>' +
        '</div></div>' +
        '<button type="button" class="st-cta-sec" data-st="toggle-script">' + (state.showScript ? '전체 대화 대본 닫기' : '📖 전체 대화 대본 보기') + '</button>' +
        scriptHtml +
        '</div>' +
        '<div class="st-footer">' +
        '<button type="button" class="st-cta" data-st="restart">다시 풀기</button>' +
        '<button type="button" class="st-cta-sec" data-st="home">홈으로</button>' +
        '</div>';
      return;
    }

    var total = state.story.steps.length;
    var pct = Math.round(((state.stepIdx + 1) / total) * 100);
    var visible = state.story.steps.slice(0, state.stepIdx + 1).map(renderStepHtml).join('');
    var popHtml = state.popoverWord && GLOSSARY[state.popoverWord]
      ? '<div class="st-popover" role="status"><div><b>' + esc(state.popoverWord) + '</b><span>' + esc(GLOSSARY[state.popoverWord]) + '</span></div>' +
        '<button type="button" class="st-pop-x" data-st="pop-close" aria-label="닫기">✕</button></div>'
      : '';
    var enabled = canContinue(state);
    var isLast = state.stepIdx + 1 >= total;

    ovEl.innerHTML =
      '<div class="st-top">' +
      '<button type="button" class="st-icon-btn" data-st="home">홈</button>' +
      '<div class="st-prog-wrap"><div class="st-prog-meta"><span>대화 스토리 (시범)</span><span>' + (state.stepIdx + 1) + ' / ' + total + '</span></div>' +
      '<div class="st-prog-bar"><div class="st-prog-fill" style="width:' + pct + '%"></div></div></div>' +
      '<button type="button" class="st-icon-btn" data-st="close">✕</button>' +
      '</div>' +
      '<div class="st-body" id="stBodyScroll">' +
      '<div class="st-title-card"><span class="st-title-icon">📖</span><div>' +
      '<div class="st-title-text">' + esc(state.story.title) + '</div>' +
      '<div class="st-title-sub">' + esc(state.story.subtitle) + ' · 파란 어휘를 눌러 뜻 확인</div>' +
      '</div></div>' +
      visible +
      popHtml +
      '</div>' +
      '<div class="st-footer">' +
      '<button type="button" class="st-cta" data-st="next"' + (enabled ? '' : ' disabled') + '>' + (isLast ? '완료하기' : '계속하기') + '</button>' +
      '</div>';

    var bodyEl = document.getElementById('stBodyScroll');
    if (bodyEl) bodyEl.scrollTop = bodyEl.scrollHeight;
  }

  function playStepIfAudio(step) {
    if (!step) return;
    if (step.kind === 'narr' || step.kind === 'dlg') {
      StoryPlayer.play(step.audio, step.text);
    }
  }

  function onOverlayClick(e) {
    var btn = e.target.closest('button');
    if (!btn || !state) return;

    var spkId = btn.getAttribute('data-st-spk');
    if (spkId) {
      var stp = state.story.steps.find(function (s) { return s.id === spkId; });
      playStepIfAudio(stp);
      return;
    }

    var word = btn.getAttribute('data-st-word');
    if (word) {
      state.popoverWord = word;
      render();
      return;
    }

    var blankVal = btn.getAttribute('data-st-blank');
    if (blankVal !== null) {
      answerBlank(state, blankVal);
      render();
      return;
    }

    var choiceVal = btn.getAttribute('data-st-choice');
    if (choiceVal !== null) {
      answerChoice(state, Number(choiceVal));
      render();
      return;
    }

    var oxVal = btn.getAttribute('data-st-ox');
    if (oxVal !== null) {
      answerOX(state, oxVal === 'true');
      render();
      return;
    }

    var pw = btn.getAttribute('data-st-pw');
    if (pw !== null) {
      pickPair(state, 'word', pw);
      render();
      return;
    }

    var pd = btn.getAttribute('data-st-pd');
    if (pd !== null) {
      pickPair(state, 'def', pd);
      render();
      return;
    }

    var act = btn.getAttribute('data-st');
    if (act === 'close' || act === 'home') { cleanup(); return; }
    if (act === 'pop-close') { state.popoverWord = null; render(); return; }
    if (act === 'toggle-script') { state.showScript = !state.showScript; render(); return; }
    if (act === 'restart') { open(); return; }
    if (act === 'next') {
      if (stepNext(state)) {
        render();
        if (!state.finished) playStepIfAudio(state.story.steps[state.stepIdx]);
        else StoryPlayer.stop();
      }
    }
  }

  function open(customStory) {
    if (typeof document === 'undefined') return;
    try { if (root.KGVoiceQuiz && root.KGVoiceQuiz.cleanup) root.KGVoiceQuiz.cleanup(); } catch (e) {}
    cleanup();
    ensureOverlay();
    state = createState(customStory || DEFAULT_STORY);
    ovEl.hidden = false;
    render();
    playStepIfAudio(state.story.steps[0]);
  }

  function bindLauncher() {
    if (typeof document === 'undefined') return;
    document.addEventListener('click', function (e) {
      var trigger = e.target && e.target.closest && e.target.closest('[data-st-open]');
      if (trigger) {
        e.preventDefault();
        open();
      }
    });
  }

  var api = {
    open: open,
    cleanup: cleanup,
    StoryPlayer: StoryPlayer,
    _test: {
      GLOSSARY: GLOSSARY,
      DEFAULT_STORY: DEFAULT_STORY,
      createState: createState,
      canContinue: canContinue,
      stepNext: stepNext,
      answerBlank: answerBlank,
      answerChoice: answerChoice,
      answerOX: answerOX,
      pickPair: pickPair,
      getSummary: getSummary
    }
  };

  root.KGStoryQuiz = api;
  if (typeof document !== 'undefined') bindLauncher();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
