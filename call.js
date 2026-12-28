/* === 시나리오형 마스코트 어휘 대화(통화 UI) + 검토 화면 (vkq_v1 단독 격리) === */
(function(){
  'use strict';
  var STORE_CC = 'vkq_v1.call.cc';
  var STORE_CLAIMED = 'vkq_v1.call.claimed';
  var BASE_XP = 23;
  var BONUS_XP = 9;

  var SCENARIOS = {
    g7: [
      {
        id: 'g7_sc1',
        title: '새 친구와 인사 나누기',
        targetWord: '배려',
        tipSummary: '상대방의 마음을 헤아려 먼저 다가가는 태도를 ‘배려’라고 해요.',
        turns: [
          {
            bot: '안녕! 새 학기라 조금 떨리지? 처음 만난 친구와 어떻게 인사하면 좋을까?',
            choices: [
              '서로를 배려하며 먼저 웃으면서 인사하면 좋겠어.',
              '먼저 이름을 알려 주고 이야기를 들어 줄래.',
              '그냥 조용히 있을래.'
            ],
            goodHint: '‘배려’를 넣어 자연스럽게 말했어요!'
          },
          {
            bot: '좋은 생각이야! 그런데 친구가 발표할 때 실수해서 부끄러워하면 어떻게 해 줄래?',
            choices: [
              '괜찮다고 응원하며 따뜻한 배려를 보여 줄게.',
              '다들 실수하니까 신경 쓰지 말라고 해 줄게.',
              '모른 척 지나갈래.'
            ],
            goodHint: '상대의 기분을 살피는 표현이 훌륭해요.'
          },
          {
            bot: '정말 멋지다! 그럼 오늘 방과 후에 같이 숙제하자고 제안해 볼까?',
            choices: [
              '좋아! 서로 도와주면 훨씬 빨리 끝날 거야.',
              '응, 배려하는 마음으로 같이 맞춰 보자.',
              '오늘은 그냥 집에 갈게.'
            ],
            goodHint: '협력과 다짐이 분명한 대답이에요.'
          },
          {
            bot: '대화 즐거웠어! 오늘의 핵심 어휘 ‘배려’를 꼭 기억해 줘.',
            choices: [
              '응, 친구를 배려하는 말을 자주 쓸게!',
              '고마워, 다음에도 또 대화하자.'
            ],
            goodHint: '마무리 인사까지 완벽해요!'
          }
        ]
      },
      {
        id: 'g7_sc2',
        title: '분실물 센터에서 물건 찾기',
        targetWord: '신중',
        tipSummary: '차분하고 꼼꼼하게 생각하고 행동함을 ‘신중’하다고 해요.',
        turns: [
          {
            bot: '학교에 필통을 두고 온 것 같아! 먼저 어떤 행동을 해 보면 좋을까?',
            choices: [
              '신중하게 오늘 다닌 교실을 차례대로 떠올려 볼게.',
              '급하게 뛰어다니면서 찾아볼래.'
            ],
            goodHint: '‘신중’을 알맞은 맥락에서 썼어요!'
          },
          {
            bot: '잘했어. 분실물함에 비슷한 필통이 두 개 있다면 어떻게 확인할래?',
            choices: [
              '이름표와 안에 든 물건을 신중하게 확인해야지.',
              '아무거나 먼저 집어 들래.'
            ],
            goodHint: '확인 절차를 꼼꼼히 말했어요.'
          },
          {
            bot: '앞으로 물건을 잃어버리지 않으려면 어떤 습관이 필요할까?',
            choices: [
              '자리를 뜨기 전에 한 번 더 신중하게 살피는 습관!',
              '친구한테 대신 챙겨 달라고 하기.'
            ],
            goodHint: '핵심 어휘와 행동 계획이 잘 이어졌어요.'
          },
          {
            bot: '완벽해! 오늘의 어휘 ‘신중’을 잘 활용했어.',
            choices: ['고마워, 신중하게 행동할게!', '다음에 또 연습하자.'],
            goodHint: '아주 자연스러운 마무리예요.'
          }
        ]
      }
    ],
    g8: [
      {
        id: 'g8_sc1',
        title: '동아리 회의에서 의견 조율하기',
        targetWord: '조화',
        tipSummary: '서로 잘 어울려 균형을 이루는 것을 ‘조화’라고 해요.',
        turns: [
          {
            bot: '축제 준비로 의견이 두 갈래로 나뉘었어. 어떻게 풀면 좋을까?',
            choices: [
              '두 아이디어의 장점을 살려 조화를 이루면 좋겠어.',
              '내 의견대로만 하자고 밀어붙일래.'
            ],
            goodHint: '‘조화’를 정확하고 자연스럽게 사용했어요!'
          },
          {
            bot: '멋지다! 역할을 나눌 때는 어떤 기준이 중요할까?',
            choices: [
              '각자의 강점이 조화를 이루도록 맡는 게 좋아.',
              '제비뽑기로 대충 정할래.'
            ],
            goodHint: '근거가 뚜렷한 표현이에요.'
          },
          {
            bot: '준비 과정에서 의견 충돌이 다시 생기면 어떻게 말할래?',
            choices: [
              '잠시 멈추고 조화를 위한 절충안을 같이 찾아보자.',
              '그냥 회의를 끝내 버릴래.'
            ],
            goodHint: '성숙한 대화 태도가 잘 드러나요.'
          },
          {
            bot: '훌륭한 회의 진행이었어! ‘조화’라는 단어가 정말 잘 어울렸어.',
            choices: ['응, 앞으로도 조화를 중시하며 대화할게.', '고마워!'],
            goodHint: '마무리까지 완벽해요.'
          }
        ]
      },
      {
        id: 'g8_sc2',
        title: '독서 토론 준비하기',
        targetWord: '성찰',
        tipSummary: '자신의 마음과 행동을 깊이 돌아보아 살피는 것을 ‘성찰’이라고 해요.',
        turns: [
          {
            bot: '방금 읽은 소설의 주인공이 큰 선택을 했어. 토론 질문으로 뭐가 좋을까?',
            choices: [
              '주인공이 자신을 성찰하는 장면이 어떤 의미인지 묻고 싶어.',
              '주인공 이름이 뭔지 물어볼래.'
            ],
            goodHint: '‘성찰’을 깊이 있는 질문에 잘 담았어요!'
          },
          {
            bot: '좋아! 네가 주인공이었다면 어떤 성찰을 했을 것 같아?',
            choices: [
              '내 행동이 다른 사람에게 준 영향을 먼저 성찰했을 거야.',
              '잘 모르겠어.'
            ],
            goodHint: '구체적인 시선이 돋보여요.'
          },
          {
            bot: '마지막으로 한 줄 소감을 정리해 볼까?',
            choices: [
              '스스로를 성찰할 때 한 뼘 더 성장한다는 걸 느꼈어.',
              '재미있게 잘 읽었어.'
            ],
            goodHint: '핵심 메시지가 깔끔하게 정리됐어요.'
          },
          {
            bot: '수고했어! ‘성찰’을 완벽하게 익혔네.',
            choices: ['고마워, 다음 토론도 기대돼!', '또 대화하자.'],
            goodHint: '멋진 마무리예요.'
          }
        ]
      }
    ],
    g9: [
      {
        id: 'g9_sc1',
        title: '진로 면접 연습하기',
        targetWord: '역지사지',
        tipSummary: '상대방의 처지에서 생각해 보는 태도를 ‘역지사지(易地思之)’라고 해요.',
        turns: [
          {
            bot: '면접관이 “팀원과의 갈등을 어떻게 해결하나요?”라고 물었어. 답해 볼래?',
            choices: [
              '역지사지의 태도로 상대의 입장을 먼저 경청하겠습니다.',
              '제 생각이 맞다고 끝까지 설명하겠습니다.'
            ],
            goodHint: '‘역지사지’를 격식 있는 답변에 훌륭히 녹였어요!'
          },
          {
            bot: '좋아요. 실제 사례를 한 문장만 더 붙여 볼까요?',
            choices: [
              '조별 과제에서 역지사지로 역할을 조정해 무사히 발표를 마쳤습니다.',
              '별다른 사례는 없습니다.'
            ],
            goodHint: '사례와 어휘 연결이 매우 자연스러워요.'
          },
          {
            bot: '마지막으로 면접관에게 전할 포부를 말해 주세요.',
            choices: [
              '늘 역지사지를 실천하며 신뢰받는 구성원이 되겠습니다.',
              '뽑아 주시면 열심히 하겠습니다.'
            ],
            goodHint: '핵심 키워드를 일관되게 강조했어요.'
          },
          {
            bot: '훌륭한 면접 연습이었어요! ‘역지사지’ 표현이 특히 돋보였어요.',
            choices: ['감사합니다! 다음 질문도 연습하고 싶어요.', '도움이 많이 됐어요.'],
            goodHint: '완벽한 마무리입니다!'
          }
        ]
      },
      {
        id: 'g9_sc2',
        title: '신문 기사 논평하기',
        targetWord: '경청',
        tipSummary: '귀를 기울여 주의 깊게 잘 듣는 것을 ‘경청(傾聽)’이라고 해요.',
        turns: [
          {
            bot: '지역 주민 공청회 기사를 읽었어. 좋은 해결책의 첫걸음은 뭘까?',
            choices: [
              '서로 다른 의견을 경청하는 분위기부터 만들어야 해.',
              '빨리 표결로 결정하면 돼.'
            ],
            goodHint: '‘경청’을 핵심 논지로 정확히 썼어요!'
          },
          {
            bot: '맞아. 반론이 나왔을 때는 어떤 태도가 필요할까?',
            choices: [
              '말을 끊지 않고 끝까지 경청한 뒤 근거를 들어 답해야지.',
              '목소리를 크게 내서 설득해야지.'
            ],
            goodHint: '논리적이고 설득력 있는 표현이에요.'
          },
          {
            bot: '기사를 한 문장으로 요약한다면?',
            choices: [
              '갈등 해결의 출발점은 언제나 서로에 대한 경청이다.',
              '많은 사람이 모였다.'
            ],
            goodHint: '간결하고 힘 있는 요약 문장입니다.'
          },
          {
            bot: '멋진 논평이었어! ‘경청’의 쓰임이 아주 정확했어.',
            choices: ['고마워, 경청하는 태도를 잊지 않을게!', '또练习해 볼게.'],
            goodHint: '훌륭한 마무리예요.'
          }
        ]
      }
    ]
  };
  // Clean typo in g9_sc2 last choice safely
  SCENARIOS.g9[1].turns[3].choices[1] = '또 연습해 볼게.';

  var S = {
    phase: 'idle', // idle | incoming | connecting | active | rate | review
    grade: 'g7',
    scIdx: 0,
    turn: 0,
    logs: [],
    bonusDone: false,
    cc: true,
    listening: false,
    rating: '',
    lastXP: 0,
    earnedXP: 0,
    el: null,
    recog: null
  };

  try {
    var savedCC = localStorage.getItem(STORE_CC);
    if (savedCC === '0') S.cc = false;
  } catch (e) {}

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function currentGrade() {
    try {
      if (window.state && (state.topic === 'g7' || state.topic === 'g8' || state.topic === 'g9')) return state.topic;
    } catch (e) {}
    return 'g7';
  }
  function currentScenario() {
    var list = SCENARIOS[S.grade] || SCENARIOS.g7;
    return list[S.scIdx % list.length];
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function speak(text) {
    try {
      if (window.speechSynthesis && typeof SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text);
        u.lang = 'ko-KR';
        u.rate = 1.0;
        window.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }
  function stopSpeak() {
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
  }
  function hasClaimedToday(scId) {
    try {
      var a = JSON.parse(localStorage.getItem(STORE_CLAIMED) || '{}');
      return a[scId] === todayKey();
    } catch (e) { return false; }
  }
  function markClaimedToday(scId) {
    try {
      var a = JSON.parse(localStorage.getItem(STORE_CLAIMED) || '{}');
      a[scId] = todayKey();
      localStorage.setItem(STORE_CLAIMED, JSON.stringify(a));
    } catch (e) {}
  }
  function grantCallXP(amount, scId) {
    if (amount <= 0 || hasClaimedToday(scId)) return 0;
    markClaimedToday(scId);
    try {
      if (typeof window.addXP === 'function') window.addXP(amount);
    } catch (e) {}
    try {
      if (window.KGLeague && typeof KGLeague.addXP === 'function') KGLeague.addXP(amount);
    } catch (e) {}
    return amount;
  }
  function evalReply(text, sc, turnObj) {
    var t = String(text || '').trim();
    var hasTarget = t.indexOf(sc.targetWord) >= 0;
    var isShort = t.length < 8;
    if (hasTarget) {
      return {
        kind: 'good',
        label: '훌륭해요 ✓',
        msg: turnObj.goodHint || ('핵심 어휘 ‘' + sc.targetWord + '’을(를) 자연스럽게 사용했어요!')
      };
    }
    if (!isShort && t === turnObj.choices[0]) {
      return { kind: 'good', label: '훌륭해요 ✓', msg: '상황에 꼭 맞는 자연스러운 표현이에요!' };
    }
    return {
      kind: 'tip',
      label: '팁 ✨',
      msg: '‘' + sc.targetWord + '’을(를) 넣어 문장을 조금 더 구체적으로 말해 보면 좋아요. 예: “' + turnObj.choices[0] + '”'
    };
  }

  function ensureOverlay() {
    if (!S.el) {
      S.el = document.createElement('div');
      S.el.id = 'kgc-root';
      S.el.setAttribute('role', 'dialog');
      S.el.setAttribute('aria-modal', 'true');
      S.el.setAttribute('aria-label', '마스코트 어휘 대화');
      document.body.appendChild(S.el);
    }
    return S.el;
  }
  function close() {
    stopSpeak();
    if (S.recog) { try { S.recog.abort(); } catch (e) {} S.recog = null; }
    S.listening = false;
    S.phase = 'idle';
    if (S.el && S.el.parentNode) { S.el.parentNode.removeChild(S.el); S.el = null; }
  }
  function open(grade) {
    S.grade = (grade === 'g7' || grade === 'g8' || grade === 'g9') ? grade : currentGrade();
    S.scIdx = 0;
    S.turn = 0;
    S.logs = [];
    S.bonusDone = false;
    S.rating = '';
    S.lastXP = 0;
    S.earnedXP = 0;
    S.phase = 'incoming';
    render();
  }

  function submitReply(raw) {
    var text = String(raw || '').trim();
    if (!text) return;
    var sc = currentScenario();
    var turnObj = sc.turns[S.turn];
    var fb = evalReply(text, sc, turnObj);
    var usedBonus = text.indexOf(sc.targetWord) >= 0;
    if (usedBonus) S.bonusDone = true;
    S.logs.push({ bot: turnObj.bot, me: text, fb: fb });
    S.lastXP = usedBonus ? 6 : 4;
    S.turn += 1;
    if (S.turn >= sc.turns.length) {
      S.phase = 'rate';
      stopSpeak();
    } else {
      speak(sc.turns[S.turn].bot);
    }
    render();
  }

  function toggleMic() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      var inp = document.getElementById('kgc-text-inp');
      if (inp) inp.focus();
      try { if (typeof window.sktoast === 'function') sktoast('이 브라우저는 음성 인식을 지원하지 않아 선택지·텍스트로 입력해 주세요.'); } catch (e) {}
      return;
    }
    if (S.listening && S.recog) {
      try { S.recog.stop(); } catch (e) {}
      S.listening = false;
      render();
      return;
    }
    try {
      var r = new SR();
      r.lang = 'ko-KR';
      r.interimResults = false;
      r.maxAlternatives = 1;
      S.recog = r;
      S.listening = true;
      r.onresult = function(ev) {
        var tr = ev && ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : '';
        S.listening = false;
        S.recog = null;
        if (tr) submitReply(tr); else render();
      };
      r.onerror = function() {
        S.listening = false;
        S.recog = null;
        render();
        try { if (typeof window.sktoast === 'function') sktoast('음성 인식을 사용할 수 없어 아래 선택지로 진행해 주세요.'); } catch (e) {}
      };
      r.onend = function() { S.listening = false; S.recog = null; };
      r.start();
      render();
    } catch (e) {
      S.listening = false;
      S.recog = null;
      render();
    }
  }

  function render() {
    if (S.phase === 'idle') return;
    var el = ensureOverlay();
    var sc = currentScenario();
    var isDark = S.phase !== 'review';
    el.className = 'kgc-ov' + (isDark ? ' is-dark' : '');

    if (S.phase === 'incoming') {
      var list = SCENARIOS[S.grade] || SCENARIOS.g7;
      var scBtns = list.map(function(item, i) {
        return '<button type="button" class="kgc-sc-btn' + (i === S.scIdx ? ' is-sel' : '') + '" data-kgc-sc="' + i + '"><span>' + esc(item.title) + '</span><span class="kgc-xp-chip">+' + BASE_XP + ' XP</span></button>';
      }).join('');
      el.innerHTML =
        '<div class="kgc-hd"><span class="kgc-badge">📞 음성 메시지</span><button type="button" class="kgc-close" data-kgc-act="close" aria-label="닫기" style="margin-left:auto">×</button></div>' +
        '<div class="kgc-body"><div class="kgc-center">' +
          '<div class="kgc-avatar-ring"><img src="img/mascot-awake.webp" alt="마스코트"/></div>' +
          '<h2 style="font-size:22px;font-weight:900;margin:0">' + esc(sc.title) + '</h2>' +
          '<p style="font-size:14px;opacity:.85;margin:0">핵심 어휘 ‘' + esc(sc.targetWord) + '’ · ' + sc.turns.length + '턴 · 보너스 +' + BONUS_XP + ' XP</p>' +
          '<div class="kgc-sc-list">' + scBtns + '</div>' +
          '<div class="kgc-call-acts">' +
            '<button type="button" class="kgc-round-btn is-reject" data-kgc-act="close" aria-label="거절">✕<span>닫기</span></button>' +
            '<button type="button" class="kgc-round-btn is-accept" data-kgc-act="accept" aria-label="통화하기">📞<span>통화하기</span></button>' +
          '</div>' +
        '</div></div>';
    } else if (S.phase === 'connecting') {
      el.innerHTML =
        '<div class="kgc-body"><div class="kgc-center">' +
          '<div class="kgc-avatar-ring"><img src="img/mascot-awake.webp" alt="마스코트"/></div>' +
          '<h2 style="font-size:20px;font-weight:900;margin:0">연결 중...</h2>' +
          '<p style="font-size:14px;opacity:.8;margin:0">' + esc(sc.title) + '</p>' +
        '</div></div>';
    } else if (S.phase === 'active') {
      var turnObj = sc.turns[S.turn];
      var pct = Math.round((S.turn / sc.turns.length) * 100);
      var choicesHtml = turnObj.choices.map(function(c, idx) {
        return '<button type="button" class="kgc-choice-btn" data-kgc-choice="' + idx + '">' + esc(c) + '</button>';
      }).join('');
      el.innerHTML =
        '<div class="kgc-hd">' +
          '<button type="button" class="kgc-close" data-kgc-act="close" aria-label="통화 종료">×</button>' +
          '<div class="kgc-prog"><i style="width:' + pct + '%"></i></div>' +
          '<button type="button" class="kgc-cc-btn' + (S.cc ? ' is-on' : '') + '" data-kgc-act="cc">CC</button>' +
        '</div>' +
        '<div class="kgc-body">' +
          '<div class="kgc-center" style="justify-content:flex-start;padding-top:6px">' +
            '<div class="kgc-avatar-ring" style="width:128px;height:128px"><img src="img/mascot-awake.webp" alt="마스코트" style="width:108px;height:108px"/></div>' +
            (S.lastXP ? '<span class="kgc-xp-pop">+' + S.lastXP + ' XP</span>' : '') +
            (S.cc ? '<div class="kgc-caption"><b>로보카</b><br>' + esc(turnObj.bot) + '</div>' : '<p style="font-size:13px;opacity:.75;margin:8px 0 0">자막이 꺼져 있어요. CC를 눌러 볼 수 있어요.</p>') +
            '<div class="kgc-mission' + (S.bonusDone ? ' is-done' : '') + '"><span>“' + esc(sc.targetWord) + '”을(를) 사용해 답변하세요</span><b>' + (S.bonusDone ? '달성! ✓' : '+' + BONUS_XP + ' XP') + '</b></div>' +
          '</div>' +
        '</div>' +
        '<div class="kgc-dock">' +
          '<button type="button" class="kgc-mic-btn' + (S.listening ? ' is-listening' : '') + '" data-kgc-act="mic">' + (S.listening ? '● 듣는 중... (탭하여 중지)' : '🎤 탭하여 말하기') + '</button>' +
          '<div class="kgc-choices">' + choicesHtml + '</div>' +
          '<div class="kgc-input-row">' +
            '<input id="kgc-text-inp" class="kgc-input" type="text" placeholder="직접 입력해 답변할 수도 있어요" maxlength="120"/>' +
            '<button type="button" class="kgc-send-btn" data-kgc-act="send">전송</button>' +
          '</div>' +
        '</div>';
    } else if (S.phase === 'rate') {
      el.innerHTML =
        '<div class="kgc-hd"><button type="button" class="kgc-close" data-kgc-act="close" aria-label="닫기" style="margin-left:auto">×</button></div>' +
        '<div class="kgc-body"><div class="kgc-center">' +
          '<div class="kgc-avatar-ring" style="width:128px;height:128px"><img src="img/mascot-awake.webp" alt="마스코트" style="width:108px;height:108px"/></div>' +
          '<h2 style="font-size:22px;font-weight:900;margin:0">통화가 끝났어요!</h2>' +
          '<p style="font-size:14px;opacity:.85;margin:0">이번 대화의 난이도는 어땠나요?</p>' +
          '<div class="kgc-rate-row">' +
            '<button type="button" class="kgc-rate-btn" data-kgc-rate="easy">너무 쉬워요</button>' +
            '<button type="button" class="kgc-rate-btn" data-kgc-rate="ok">딱 맞아요</button>' +
            '<button type="button" class="kgc-rate-btn" data-kgc-rate="hard">너무 어려워요</button>' +
          '</div>' +
        '</div></div>';
    } else if (S.phase === 'review') {
      var rows = S.logs.map(function(entry) {
        return '<div class="kgc-bub-row">' +
          '<div class="kgc-bub is-bot"><b>로보카</b><br>' + esc(entry.bot) + '</div>' +
          '<div class="kgc-bub is-me">' + esc(entry.me) + '</div>' +
          '<div class="kgc-fb-card ' + (entry.fb.kind === 'good' ? 'is-good' : 'is-tip') + '"><b>' + esc(entry.fb.label) + '</b> ' + esc(entry.fb.msg) + '</div>' +
        '</div>';
      }).join('');
      var xpText = S.earnedXP > 0 ? ('+' + S.earnedXP + ' XP 지급 완료') : '오늘 이미 XP를 받은 시나리오예요';
      el.innerHTML =
        '<div class="kgc-hd"><h2 style="font-size:19px;font-weight:900;margin:0">대화 내용을 검토하세요</h2><button type="button" class="kgc-close" data-kgc-act="close" aria-label="닫기" style="margin-left:auto">×</button></div>' +
        '<div class="kgc-body">' +
          '<div class="kgc-rev-summary">' +
            '<h3>학습 요점 · ' + esc(xpText) + '</h3>' +
            '<p><b>핵심 어휘:</b> ' + esc(sc.targetWord) + ' · <b>보너스 미션:</b> ' + (S.bonusDone ? '달성 (+' + BONUS_XP + ' XP)' : '미달성') + '<br>' + esc(sc.tipSummary) + '</p>' +
          '</div>' +
          rows +
          '<button type="button" class="kgc-cta" data-kgc-act="close">학습으로 돌아가기</button>' +
        '</div>';
    }
    bindEvents(el);
  }

  function bindEvents(el) {
    el.querySelectorAll('[data-kgc-act]').forEach(function(b) {
      b.onclick = function() {
        var a = b.getAttribute('data-kgc-act');
        if (a === 'close') close();
        else if (a === 'accept') {
          S.phase = 'connecting';
          render();
          setTimeout(function() {
            if (S.phase !== 'connecting') return;
            S.phase = 'active';
            speak(currentScenario().turns[0].bot);
            render();
          }, 700);
        } else if (a === 'cc') {
          S.cc = !S.cc;
          try { localStorage.setItem(STORE_CC, S.cc ? '1' : '0'); } catch (e) {}
          render();
        } else if (a === 'mic') toggleMic();
        else if (a === 'send') {
          var inp = document.getElementById('kgc-text-inp');
          if (inp && inp.value.trim()) submitReply(inp.value);
        }
      };
    });
    el.querySelectorAll('[data-kgc-sc]').forEach(function(b) {
      b.onclick = function() {
        S.scIdx = parseInt(b.getAttribute('data-kgc-sc') || '0', 10) || 0;
        render();
      };
    });
    el.querySelectorAll('[data-kgc-choice]').forEach(function(b) {
      b.onclick = function() {
        var idx = parseInt(b.getAttribute('data-kgc-choice') || '0', 10) || 0;
        var sc = currentScenario();
        submitReply(sc.turns[S.turn].choices[idx]);
      };
    });
    el.querySelectorAll('[data-kgc-rate]').forEach(function(b) {
      b.onclick = function() {
        S.rating = b.getAttribute('data-kgc-rate') || 'ok';
        var sc = currentScenario();
        var total = BASE_XP + (S.bonusDone ? BONUS_XP : 0);
        S.earnedXP = grantCallXP(total, sc.id);
        S.phase = 'review';
        render();
      };
    });
    var inp = el.querySelector('#kgc-text-inp');
    if (inp) {
      inp.onkeydown = function(ev) {
        if (ev.key === 'Enter' && inp.value.trim()) submitReply(inp.value);
      };
    }
  }

  function ensureEntryButton() {
    if (document.getElementById('kgc-fab-btn')) return;
    var btn = document.createElement('button');
    btn.id = 'kgc-fab-btn';
    btn.type = 'button';
    btn.className = 'kgc-fab';
    btn.setAttribute('aria-label', '어휘 대화 열기');
    btn.innerHTML = '<span class="kgc-fab-dot" aria-hidden="true"></span><span>어휘 대화</span>';
    btn.onclick = function() { open(); };
    document.body.appendChild(btn);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureEntryButton);
  } else {
    ensureEntryButton();
  }

  window.KGCall = {
    open: open,
    close: close,
    scenarios: SCENARIOS,
    evalReply: evalReply,
    _state: function() { return S; }
  };
})();
