/* ===== 퀴즈로보카 말하기 퀴즈 (voice-20261229, 무료·무서버 시범 프로토타입) =====
 * 기존 call1 어휘 대화와 별개의 선택형 모드.
 * 음성 우선순위: audio/voice/*.mp3 (향후 Gemini TTS 무료 배치 드롭인 슬롯) -> 브라우저 SpeechSynthesis (ko-KR) 폴백.
 */
(function (root) {
  'use strict';

  var FALLBACK_QUESTIONS = [
    { id: 'fb1', word: '설상가상', meaning: '눈 위에 서리가 덮인다는 뜻으로, 불행이 겹침', choices: ['설상가상', '일석이조', '자강불식', '모로'] },
    { id: 'fb2', word: '모로', meaning: '비껴서 또는 대각선으로', choices: ['모로', '다문다문', '밍밍하다', '겉치레'] },
    { id: 'fb3', word: '밍밍하다', meaning: '음식 맛이 몹시 싱겁다', choices: ['밍밍하다', '눋눋하다', '가뿐하다', '소슬하다'] },
    { id: 'fb4', word: '겉치레', meaning: '겉만 보기 좋게 꾸미어 드러냄', choices: ['겉치레', '실속', '허술함', '소탈함'] },
    { id: 'fb5', word: '다문다문', meaning: '사이가 조금씩 뜨고 드문드문하게', choices: ['다문다문', '빽빽이', '연달아', '나란히'] }
  ];

  var FEEDBACK_OK = '정답입니다';
  var FEEDBACK_RETRY = '다시 한 번 말해주세요';

  function normalizeText(s) {
    return String(s || '')
      .replace(/\(.*?\)|\[.*?\]/g, '')
      .replace(/[.,!?~'"“”‘’·\s]/g, '')
      .trim()
      .toLowerCase();
  }

  function stripHintWord(raw) {
    return String(raw || '').replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim();
  }

  function buildPrompt(item) {
    var m = String(item.meaning || '').replace(/[.\s]+$/, '');
    return '“' + m + '” — 이 뜻을 가진 어휘를 말해보세요.';
  }

  function gradeTurn(state, userText) {
    var q = state.questions[state.idx];
    var cleanUser = String(userText || '').trim();
    var target = stripHintWord(q.word);
    var normU = normalizeText(cleanUser);
    var normT = normalizeText(target);
    var isCorrect = Boolean(normU && normT && (normU === normT || (normT.length >= 2 && normU.indexOf(normT) !== -1)));

    var turn = state.currentTurn || {
      id: q.id,
      prompt: buildPrompt(q),
      target: target,
      meaning: q.meaning,
      audioSlot: 'audio/voice/q_' + q.id + '.mp3',
      attempts: [],
      result: 'pending',
      retried: false
    };
    turn.attempts.push({ text: cleanUser || '(인식된 내용 없음)', ok: isCorrect });
    state.currentTurn = turn;

    if (isCorrect) {
      turn.result = 'correct';
      state.correctCount += 1;
      state.xp += 10;
      state.transcript.push(turn);
      state.currentTurn = null;
      state.attemptsOnCurrent = 0;
      var doneAfterOk = state.idx + 1 >= state.questions.length;
      return {
        outcome: 'correct',
        message: FEEDBACK_OK,
        audioSlot: 'audio/voice/correct.mp3',
        advance: true,
        finished: doneAfterOk,
        target: target
      };
    }

    if (state.attemptsOnCurrent === 0) {
      state.attemptsOnCurrent = 1;
      turn.retried = true;
      return {
        outcome: 'retry',
        message: FEEDBACK_RETRY,
        audioSlot: 'audio/voice/retry.mp3',
        advance: false,
        finished: false,
        target: target
      };
    }

    turn.result = 'wrong';
    state.transcript.push(turn);
    state.currentTurn = null;
    state.attemptsOnCurrent = 0;
    var doneAfterWrong = state.idx + 1 >= state.questions.length;
    return {
      outcome: 'wrong',
      message: '정답은 ' + target + '입니다',
      audioSlot: 'audio/voice/wrong_' + q.id + '.mp3',
      advance: true,
      finished: doneAfterWrong,
      target: target
    };
  }

  function createSession(questions) {
    var list = (Array.isArray(questions) && questions.length ? questions : FALLBACK_QUESTIONS).slice(0, 5);
    return {
      questions: list,
      idx: 0,
      attemptsOnCurrent: 0,
      correctCount: 0,
      xp: 0,
      transcript: [],
      currentTurn: null,
      finished: false
    };
  }

  function pickQuestionsFromPack(count) {
    var want = count || 5;
    try {
      var pack = (root && root.KGV2_PACK) ? root.KGV2_PACK : null;
      if (!pack) return FALLBACK_QUESTIONS.slice(0, want);
      var pool = [];
      var grades = ['g8', 'g7', 'g9'];
      for (var g = 0; g < grades.length; g++) {
        var arr = pack[grades[g]] && pack[grades[g]].items ? pack[grades[g]].items : (Array.isArray(pack[grades[g]]) ? pack[grades[g]] : []);
        for (var i = 0; i < arr.length; i++) {
          var it = arr[i];
          if (!it || it.type !== 'mcq' || !it.opts || it.opts.length < 4) continue;
          var ans = stripHintWord(it.opts[it.ans]);
          var def = String(it.exp || it.stem || '').replace(/\s+/g, ' ').trim();
          if (ans && ans.length >= 2 && ans.length <= 8 && !/[A-Za-z]/.test(ans) && def.length >= 6 && def.length <= 70) {
            pool.push({
              id: String(it.id || ('vk_' + pool.length)),
              word: ans,
              meaning: def,
              choices: it.opts.slice(0, 4).map(stripHintWord)
            });
          }
          if (pool.length >= 40) break;
        }
        if (pool.length >= 40) break;
      }
      if (pool.length < 3) return FALLBACK_QUESTIONS.slice(0, want);
      // 셔플 후 상위 want개 선택
      for (var j = pool.length - 1; j > 0; j--) {
        var r = Math.floor(Math.random() * (j + 1));
        var t = pool[j]; pool[j] = pool[r]; pool[r] = t;
      }
      return pool.slice(0, want);
    } catch (e) {
      return FALLBACK_QUESTIONS.slice(0, want);
    }
  }

  /* ===== 무료 VoicePlayer (audio/voice/*.mp3 우선 -> SpeechSynthesis 폴백) ===== */
  var activeAudio = null;
  var activeUtter = null;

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
      activeUtter = null;
    } catch (e) {}
  }

  function pickKoreanVoice() {
    if (!root || !root.speechSynthesis || !root.speechSynthesis.getVoices) return null;
    var voices = root.speechSynthesis.getVoices() || [];
    var ko = voices.filter(function (v) { return /ko[-_]?KR/i.test(v.lang || ''); });
    if (!ko.length) return null;
    var pref = ko.filter(function (v) { return /google|natural|neural|heami|yuna|sunhi/i.test(v.name || ''); });
    return pref[0] || ko[0];
  }

  function speakTextFallback(text, onStart, onEnd) {
    if (!root || !root.speechSynthesis || !root.SpeechSynthesisUtterance) {
      if (onEnd) onEnd('none');
      return;
    }
    try {
      root.speechSynthesis.cancel();
      var u = new root.SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR';
      u.rate = 0.96;
      var v = pickKoreanVoice();
      if (v) u.voice = v;
      u.onstart = function () { if (onStart) onStart('tts'); };
      u.onend = function () { activeUtter = null; if (onEnd) onEnd('tts'); };
      u.onerror = function () { activeUtter = null; if (onEnd) onEnd('error'); };
      activeUtter = u;
      root.speechSynthesis.speak(u);
    } catch (e) {
      if (onEnd) onEnd('error');
    }
  }

  var VoicePlayer = {
    play: function (slotUrl, text, opts) {
      opts = opts || {};
      stopAudio();
      var onStart = opts.onStart;
      var onEnd = opts.onEnd;
      if (typeof root.Audio === 'function' && slotUrl) {
        var settled = false;
        var a = new root.Audio();
        activeAudio = a;
        var fallbackOnce = function () {
          if (settled) return;
          settled = true;
          activeAudio = null;
          speakTextFallback(text, onStart, onEnd);
        };
        a.preload = 'none';
        a.onplay = function () { if (!settled && onStart) onStart('file'); };
        a.onended = function () {
          if (settled) return;
          settled = true;
          activeAudio = null;
          if (onEnd) onEnd('file');
        };
        a.onerror = fallbackOnce;
        try {
          a.src = slotUrl;
          var p = a.play();
          if (p && typeof p.catch === 'function') p.catch(fallbackOnce);
          return;
        } catch (e) {
          fallbackOnce();
          return;
        }
      }
      speakTextFallback(text, onStart, onEnd);
    },
    stop: stopAudio
  };

  /* ===== 브라우저 UI (DOM 환경에서만 활성화) ===== */
  var ovEl = null;
  var session = null;
  var recognition = null;
  var isListening = false;
  var captionOn = true;
  var showFallback = false;
  var micUnsupported = false;
  var lastTranscript = '';
  var avatarState = 'idle'; // idle | speaking | listening | correct | retry | wrong
  var statusText = '준비됨';
  var banner = null; // { kind: 'ok'|'retry'|'wrong', text: '' }
  var timers = [];

  function addTimer(fn, ms) {
    var id = setTimeout(function () {
      timers = timers.filter(function (t) { return t !== id; });
      fn();
    }, ms);
    timers.push(id);
    return id;
  }

  function clearAllTimers() {
    for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]);
    timers = [];
  }

  function stopRecognition() {
    isListening = false;
    if (recognition) {
      try {
        recognition.onresult = null;
        recognition.onerror = null;
        recognition.onend = null;
        recognition.abort();
      } catch (e) {}
      recognition = null;
    }
  }

  function cleanup() {
    clearAllTimers();
    stopRecognition();
    VoicePlayer.stop();
    if (ovEl) {
      ovEl.hidden = true;
    }
    session = null;
    banner = null;
    lastTranscript = '';
    avatarState = 'idle';
  }

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function avatarSvg(state) {
    var mouth = '';
    if (state === 'speaking') {
      mouth = '<ellipse class="vq-mouth-speaking" cx="60" cy="79" rx="9" ry="7" fill="#e11d48"/>';
    } else if (state === 'correct') {
      mouth = '<path d="M48 75 Q60 90 72 75" fill="none" stroke="#15803d" stroke-width="4" stroke-linecap="round"/>';
    } else if (state === 'retry') {
      mouth = '<path d="M51 79 Q60 74 69 79" fill="none" stroke="#b45309" stroke-width="3.5" stroke-linecap="round"/>';
    } else if (state === 'wrong') {
      mouth = '<path d="M50 82 Q60 74 70 82" fill="none" stroke="#b91c1c" stroke-width="3.5" stroke-linecap="round"/>';
    } else if (state === 'listening') {
      mouth = '<circle cx="60" cy="78" r="4.5" fill="#0f766e"/>';
    } else {
      mouth = '<path d="M50 76 Q60 84 70 76" fill="none" stroke="#334155" stroke-width="3.5" stroke-linecap="round"/>';
    }

    var brow = '';
    if (state === 'wrong' || state === 'retry') {
      brow = '<path d="M39 50 L49 54 M81 50 L71 54" stroke="#334155" stroke-width="3" stroke-linecap="round"/>';
    } else if (state === 'correct') {
      brow = '<path d="M38 51 Q44 45 50 51 M70 51 Q76 45 82 51" fill="none" stroke="#15803d" stroke-width="3" stroke-linecap="round"/>';
    }

    return (
      '<svg class="vq-avatar-svg" viewBox="0 0 120 120" aria-hidden="true">' +
      '<circle cx="60" cy="60" r="52" fill="#e0e7ff" stroke="#818cf8" stroke-width="4"/>' +
      '<circle cx="60" cy="62" r="40" fill="#fff7ed"/>' +
      '<path d="M22 52 Q28 16 60 16 Q92 16 98 52 Q84 36 60 38 Q36 36 22 52 Z" fill="#4f46e5"/>' +
      '<polygon points="84,26 87,32 94,33 89,37 90,44 84,40 78,44 79,37 74,33 81,32" fill="#facc15"/>' +
      brow +
      '<ellipse class="vq-eye" cx="45" cy="61" rx="5" ry="6" fill="#1e293b"/>' +
      '<ellipse class="vq-eye" cx="75" cy="61" rx="5" ry="6" fill="#1e293b"/>' +
      '<circle cx="43.5" cy="59" r="1.7" fill="#fff"/>' +
      '<circle cx="73.5" cy="59" r="1.7" fill="#fff"/>' +
      '<circle cx="34" cy="72" r="6" fill="#fda4af" opacity="0.55"/>' +
      '<circle cx="86" cy="72" r="6" fill="#fda4af" opacity="0.55"/>' +
      mouth +
      '</svg>'
    );
  }

  function ensureOverlay() {
    if (ovEl) return ovEl;
    ovEl = document.createElement('div');
    ovEl.className = 'vq-ov';
    ovEl.id = 'vqOverlay';
    ovEl.setAttribute('role', 'dialog');
    ovEl.setAttribute('aria-modal', 'true');
    ovEl.setAttribute('aria-label', '말하기 퀴즈');
    ovEl.hidden = true;
    ovEl.addEventListener('click', onOverlayClick);
    ovEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.id === 'vqTextInput') {
        submitUserAnswer(e.target.value);
      }
    });
    document.body.appendChild(ovEl);
    return ovEl;
  }

  function renderQuizView() {
    var q = session.questions[session.idx];
    var total = session.questions.length;
    var pct = Math.round(((session.idx) / total) * 100);
    var promptText = buildPrompt(q);
    var stateCls = 'vq-state-' + avatarState;
    var showXp = avatarState === 'correct';

    var micLabel = isListening ? '탭하여 보내기' : '탭하여 말하기';
    var fallbackHtml = '';
    if (showFallback || micUnsupported) {
      var choicesHtml = (q.choices || []).map(function (c) {
        return '<button type="button" class="vq-choice-btn" data-vq-choice="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('');
      fallbackHtml =
        '<div class="vq-fallback-box">' +
        '<div class="vq-input-row">' +
        '<input id="vqTextInput" type="text" placeholder="정답 어휘를 직접 입력하세요" autocomplete="off" />' +
        '<button type="button" class="vq-send-btn" data-vq="send-text">보내기</button>' +
        '</div>' +
        '<div class="vq-choices">' + choicesHtml + '</div>' +
        '</div>';
    }

    var bannerHtml = banner
      ? '<div class="vq-feedback-banner is-' + banner.kind + '">' + esc(banner.text) + '</div>'
      : '';

    var heardHtml = lastTranscript
      ? '<div class="vq-user-heard">내 답변: “' + esc(lastTranscript) + '”</div>'
      : '';

    ovEl.innerHTML =
      '<div class="vq-top">' +
      '<button type="button" class="vq-icon-btn" data-vq="home" aria-label="홈으로">홈</button>' +
      '<div class="vq-prog-wrap">' +
      '<div class="vq-prog-meta"><span>말하기 퀴즈 (시범)</span><span>' + (session.idx + 1) + ' / ' + total + '</span></div>' +
      '<div class="vq-prog-bar"><div class="vq-prog-fill" style="width:' + pct + '%"></div></div>' +
      '</div>' +
      '<button type="button" class="vq-icon-btn" data-vq="cc" aria-pressed="' + (captionOn ? 'true' : 'false') + '">CC</button>' +
      '<button type="button" class="vq-icon-btn" data-vq="close" aria-label="닫기">✕</button>' +
      '</div>' +
      '<div class="vq-body">' +
      '<div class="vq-stage ' + stateCls + '">' +
      '<div class="vq-avatar-wrap">' +
      avatarSvg(avatarState) +
      '<div class="vq-xp-pop ' + (showXp ? 'is-show' : '') + '">+10 XP</div>' +
      '</div>' +
      '<div class="vq-status-pill">' + esc(statusText) + '</div>' +
      '</div>' +
      '<div class="vq-bubble">' +
      (captionOn
        ? '<div class="vq-bubble-q">' + esc(promptText) + '</div>'
        : '<div class="vq-bubble-hidden">자막(CC)이 꺼져 있습니다. 음성을 듣고 답해보세요.</div>') +
      (session.attemptsOnCurrent > 0
        ? '<div class="vq-bubble-sub">재시도 기회 1회 남음 · 초성 힌트: ' + esc(stripHintWord(q.word).charAt(0)) + '…</div>'
        : '') +
      '<button type="button" class="vq-replay-btn" data-vq="replay">🔊 다시 듣기</button>' +
      '</div>' +
      bannerHtml +
      heardHtml +
      '</div>' +
      '<div class="vq-footer">' +
      '<div class="vq-wave ' + (isListening ? 'is-on' : '') + '" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>' +
      (micUnsupported
        ? '<div class="vq-mode-note">이 환경에서는 마이크 음성 인식을 지원하지 않아 입력/선택지로 진행해요.</div>'
        : '<button type="button" class="vq-mic-btn ' + (isListening ? 'is-rec' : '') + '" data-vq="mic">' + micLabel + '</button>') +
      fallbackHtml +
      (!micUnsupported
        ? '<button type="button" class="vq-link-toggle" data-vq="toggle-fallback">' + (showFallback ? '입력/선택지 숨기기' : '마이크 대신 직접 입력·선택지로 답하기') + '</button>'
        : '') +
      '<div class="vq-mode-note">무료 시범 모드 · 사전 녹음 파일이 없으면 기기 음성(SpeechSynthesis)으로 재생돼요.</div>' +
      '</div>';
  }

  function renderReviewView() {
    var total = session.questions.length;
    var itemsHtml = session.transcript.map(function (t, i) {
      var attemptBubbles = t.attempts.map(function (a, k) {
        var badge = (k === 1 || (t.retried && k === 0)) ? '<span class="vq-badge">' + (k === 0 ? '1차 시도' : '재시도') + '</span>' : '';
        var cls = a.ok ? 'is-ok' : 'is-wrong';
        return '<div class="vq-chat vq-chat-user ' + cls + '">' + esc(a.text) + badge + '</div>';
      }).join('');
      return (
        '<div class="vq-turn-card">' +
        '<div class="vq-chat vq-chat-bot"><strong>' + (i + 1) + '.</strong> ' + esc(t.prompt) +
        ' <button type="button" class="vq-replay-btn" data-vq-replay-idx="' + i + '">🔊 다시 듣기</button></div>' +
        attemptBubbles +
        '<div class="vq-turn-ans">정답 표현: <strong>' + esc(t.target) + '</strong> · ' + esc(t.meaning) + '</div>' +
        '</div>'
      );
    }).join('');

    ovEl.innerHTML =
      '<div class="vq-top">' +
      '<button type="button" class="vq-icon-btn" data-vq="home">홈</button>' +
      '<div class="vq-prog-wrap"><div class="vq-prog-meta"><span>대화 내용 검토</span><span>' + total + '문항 완료</span></div>' +
      '<div class="vq-prog-bar"><div class="vq-prog-fill" style="width:100%"></div></div></div>' +
      '<button type="button" class="vq-icon-btn" data-vq="close">✕</button>' +
      '</div>' +
      '<div class="vq-body">' +
      '<div class="vq-review-head">' +
      '<div class="vq-review-title">말하기 퀴즈 완료!</div>' +
      '<div class="vq-review-score">' + session.correctCount + ' / ' + total + ' 정답 · 획득 +' + session.xp + ' XP (시범)</div>' +
      '</div>' +
      '<div class="vq-review-list">' + itemsHtml + '</div>' +
      '</div>' +
      '<div class="vq-footer">' +
      '<button type="button" class="vq-mic-btn" data-vq="restart">다시 말하기 연습</button>' +
      '<button type="button" class="vq-link-toggle" data-vq="close">홈으로 돌아가기</button>' +
      '</div>';
  }

  function speakQuestion(q) {
    var promptText = buildPrompt(q);
    avatarState = 'speaking';
    statusText = '문제 읽는 중…';
    renderQuizView();
    VoicePlayer.play('audio/voice/q_' + q.id + '.mp3', promptText, {
      onStart: function () {
        avatarState = 'speaking';
        statusText = '문제 읽는 중…';
        if (ovEl && !ovEl.hidden && session && !session.finished) renderQuizView();
      },
      onEnd: function () {
        if (!session || session.finished) return;
        if (!isListening) {
          avatarState = 'idle';
          statusText = '준비됨 · 말하기 버튼을 눌러보세요';
          if (ovEl && !ovEl.hidden) renderQuizView();
        }
      }
    });
  }

  function startListening() {
    var SR = root.SpeechRecognition || root.webkitSpeechRecognition;
    if (!SR) {
      micUnsupported = true;
      showFallback = true;
      statusText = '직접 입력 또는 선택지로 답하세요';
      renderQuizView();
      return;
    }
    VoicePlayer.stop();
    stopRecognition();
    try {
      var rec = new SR();
      rec.lang = 'ko-KR';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.continuous = false;
      recognition = rec;
      isListening = true;
      lastTranscript = '';
      banner = null;
      avatarState = 'listening';
      statusText = '듣고 있어요… 말씀 후 탭하여 보내기';
      renderQuizView();

      rec.onresult = function (ev) {
        var txt = '';
        for (var i = 0; i < ev.results.length; i++) {
          txt += ev.results[i][0].transcript;
        }
        lastTranscript = txt.trim();
        if (ovEl && !ovEl.hidden && session && !session.finished) renderQuizView();
      };
      rec.onerror = function () {
        stopRecognition();
        showFallback = true;
        avatarState = 'idle';
        statusText = '마이크 권한 또는 인식 오류 · 입력/선택지로 답하세요';
        if (ovEl && !ovEl.hidden && session && !session.finished) renderQuizView();
      };
      rec.onend = function () {
        var hadText = lastTranscript;
        isListening = false;
        recognition = null;
        if (hadText && session && !session.finished) {
          submitUserAnswer(hadText);
        } else if (session && !session.finished) {
          avatarState = 'idle';
          statusText = '준비됨 · 다시 말하거나 직접 입력하세요';
          renderQuizView();
        }
      };
      rec.start();
    } catch (e) {
      stopRecognition();
      micUnsupported = true;
      showFallback = true;
      statusText = '직접 입력 또는 선택지로 답하세요';
      renderQuizView();
    }
  }

  function submitUserAnswer(rawText) {
    if (!session || session.finished) return;
    stopRecognition();
    VoicePlayer.stop();
    var text = String(rawText || '').trim();
    if (!text) return;
    lastTranscript = text;
    var res = gradeTurn(session, text);

    if (res.outcome === 'correct') {
      avatarState = 'correct';
      statusText = '정답!';
      banner = { kind: 'ok', text: res.message };
    } else if (res.outcome === 'retry') {
      avatarState = 'retry';
      statusText = '한 번 더 도전!';
      banner = { kind: 'retry', text: res.message };
    } else {
      avatarState = 'wrong';
      statusText = '다음 문항으로 넘어가요';
      banner = { kind: 'wrong', text: res.message };
    }
    renderQuizView();

    VoicePlayer.play(res.audioSlot, res.message, {
      onEnd: function () {
        if (!session) return;
        addTimer(function () {
          if (!session) return;
          if (res.advance) {
            if (res.finished) {
              session.finished = true;
              avatarState = 'idle';
              renderReviewView();
            } else {
              session.idx += 1;
              lastTranscript = '';
              banner = null;
              speakQuestion(session.questions[session.idx]);
            }
          } else {
            lastTranscript = '';
            avatarState = 'idle';
            statusText = '같은 문항 재시도 중';
            renderQuizView();
          }
        }, 650);
      }
    });
  }

  function onOverlayClick(e) {
    var btn = e.target.closest('button');
    if (!btn) return;

    var replayIdx = btn.getAttribute('data-vq-replay-idx');
    if (replayIdx !== null && session && session.transcript[Number(replayIdx)]) {
      var t = session.transcript[Number(replayIdx)];
      VoicePlayer.play(t.audioSlot, t.prompt, {});
      return;
    }

    var choiceVal = btn.getAttribute('data-vq-choice');
    if (choiceVal !== null) {
      submitUserAnswer(choiceVal);
      return;
    }

    var act = btn.getAttribute('data-vq');
    if (!act) return;

    if (act === 'close' || act === 'home') {
      cleanup();
      return;
    }
    if (act === 'cc') {
      captionOn = !captionOn;
      renderQuizView();
      return;
    }
    if (act === 'replay' && session && !session.finished) {
      speakQuestion(session.questions[session.idx]);
      return;
    }
    if (act === 'toggle-fallback') {
      showFallback = !showFallback;
      renderQuizView();
      return;
    }
    if (act === 'send-text') {
      var inp = document.getElementById('vqTextInput');
      if (inp && inp.value.trim()) submitUserAnswer(inp.value);
      return;
    }
    if (act === 'mic') {
      if (isListening) {
        var txt = lastTranscript;
        stopRecognition();
        if (txt) submitUserAnswer(txt);
        else {
          avatarState = 'idle';
          statusText = '인식된 음성이 없어요. 다시 말하거나 직접 입력하세요.';
          showFallback = true;
          renderQuizView();
        }
      } else {
        startListening();
      }
      return;
    }
    if (act === 'restart') {
      open();
    }
  }

  function open(customQuestions) {
    if (typeof document === 'undefined') return;
    try { if (root.KGStoryQuiz && root.KGStoryQuiz.cleanup) root.KGStoryQuiz.cleanup(); } catch (e) {}
    cleanup();
    ensureOverlay();
    micUnsupported = !(root.SpeechRecognition || root.webkitSpeechRecognition);
    showFallback = micUnsupported;
    session = createSession(customQuestions || pickQuestionsFromPack(5));
    ovEl.hidden = false;
    banner = null;
    lastTranscript = '';
    speakQuestion(session.questions[0]);
  }

  function bindGlobalLauncher() {
    if (typeof document === 'undefined') return;
    document.addEventListener('click', function (e) {
      var trigger = e.target && e.target.closest && e.target.closest('[data-vq-open]');
      if (trigger) {
        e.preventDefault();
        open();
      }
    });
  }

  var api = {
    open: open,
    cleanup: cleanup,
    VoicePlayer: VoicePlayer,
    // 테스트용 순수 함수
    _test: {
      normalizeText: normalizeText,
      buildPrompt: buildPrompt,
      createSession: createSession,
      gradeTurn: gradeTurn,
      FALLBACK_QUESTIONS: FALLBACK_QUESTIONS
    }
  };

  root.KGVoiceQuiz = api;
  if (typeof document !== 'undefined') bindGlobalLauncher();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
