(function () {
  'use strict';

  var KEY = 'vkq_v1.v1.avatar.v1';
  var looks = Array(2).fill(['기본', '밤색 · 호박빛 눈', '차콜 · 잿빛 눈', '애쉬 · 올리브빛 눈']);
  var hairFilters = [
    ['', 'sepia(.46) saturate(1.22) brightness(.96)', 'saturate(.14) brightness(.78)', 'saturate(.59) hue-rotate(27deg) brightness(1.25)'],
    ['', 'saturate(1.2) brightness(1.2)', 'saturate(.20) brightness(.74)', 'sepia(.4) saturate(.72) brightness(1.26)']
  ];
  var outfits = ['기본색', '네이비', '세이지', '따뜻한 베이지'];
  var accessories = ['둥근 안경','사각 안경','진주 머리핀','빨간 리본','골드 링','헤어밴드','반짝이 안경','꽃잎 별가루'];

  var geom = {
    student: {
      w:251, h:300, cx:145, lx:109, rx:171, ey:138, earY:158, ex1:71, ex2:196, hatX:123, iris:[[109,143],[171,137]],
      hair:'M0 0H251V224H180L174 202Q208 182 212 142Q214 96 168 54Q162 102 122 118L84 112L78 144Q58 140 54 156Q52 184 86 202L96 222H0Z M42 74L88 74V124H42Z',
      cloth:'M0 216L77 205L111 207L125 222L140 226L158 222L165 211L190 207L251 222V300H0Z',
      clothing:['','hue-rotate(203deg) saturate(.66) brightness(.82)','hue-rotate(100deg) saturate(.55) brightness(1.12)','sepia(.50) saturate(.78) brightness(1.30)']
    },
    hajun: {
      w:229,h:300,cx:117,lx:83,rx:151,ey:135,earY:155,ex1:50,ex2:184,hatX:111,iris:[[83,139],[152,136]],
      hair:'M0 0H229V162H180Q178 124 170 106L150 82L130 64L121 75L122 108L110 102L91 80Q74 108 56 126L46 162H0Z',
      cloth:'M0 205L81 194L93 201L91 214L98 221L119 229L144 216L148 200L169 202L229 224V300H0Z',
      clothing:['','hue-rotate(43deg) saturate(.73) brightness(.82)','hue-rotate(250deg) saturate(.72) brightness(1.07)','sepia(.50) saturate(.66) brightness(1.35)']
    }
  };

  /* === 8개 캐릭터별 고유 전용 액세서리 목록 + 실루엣/좌표 맞춤 SVG (1:1 썸네일 공유) === */
  function starP(x, y, s){
    var q = s * 0.24;
    return 'M'+x+' '+(y-s)+'L'+(x+q)+' '+(y-q)+'L'+(x+s)+' '+y+'L'+(x+q)+' '+(y+q)+'L'+x+' '+(y+s)+'L'+(x-q)+' '+(y+q)+'L'+(x-s)+' '+y+'L'+(x-q)+' '+(y-q)+'Z';
  }
  function bowSVG(cx, cy, s, c1, c2, stroke){
    stroke = stroke || '#4b2a34';
    return '<g transform="translate('+cx+' '+cy+') scale('+s+')">' +
      '<path d="M0 0 C-14 -14 -24 -6 -22 2 C-20 10 -10 10 0 0 Z" fill="'+c1+'" stroke="'+stroke+'" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M0 0 C14 -14 24 -6 22 2 C20 10 10 10 0 0 Z" fill="'+c1+'" stroke="'+stroke+'" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M-4 3 L-10 17 L-3 13 L0 18 L0 4 Z" fill="'+c2+'" stroke="'+stroke+'" stroke-width="1.2"/>' +
      '<path d="M4 3 L10 17 L3 13 L0 18 L0 4 Z" fill="'+c2+'" stroke="'+stroke+'" stroke-width="1.2"/>' +
      '<circle cx="0" cy="0" r="5" fill="'+c2+'" stroke="'+stroke+'" stroke-width="1.6"/>' +
      '</g>';
  }
  function glassesSVG(lx, rx, ey, ew, eh, sq, tint, glint, uid){
    var fc = tint === 0 ? '#52444c' : '#2c2938';
    var shine = tint === 2
      ? '<defs><linearGradient id="'+uid+'lg" x1="0%" y1="0%" x2="25%" y2="100%"><stop stop-color="#353442"/><stop offset=".55" stop-color="#17161e"/><stop offset="1" stop-color="#09090f"/></linearGradient></defs>'
      : '';
    var fill = tint === 2 ? 'url(#'+uid+'lg)' : tint === 1 ? '#4b4463' : '#fff';
    var op = tint === 2 ? '1' : tint === 1 ? '.34' : '.06';
    function lens(x){
      return sq
        ? '<rect x="'+(x-ew)+'" y="'+(ey-eh)+'" width="'+(ew*2)+'" height="'+(eh*2)+'" rx="6"/>'
        : '<ellipse cx="'+x+'" cy="'+ey+'" rx="'+ew+'" ry="'+eh+'"/>';
    }
    var g = '<g class="kgav-eyewear" stroke-linecap="round" stroke-linejoin="round">' + shine +
      '<g fill="none" stroke="'+fc+'" stroke-width="3.4"><path d="M'+(lx+ew)+' '+(ey-3)+'Q'+((lx+rx)/2)+' '+(ey-7)+' '+(rx-ew)+' '+(ey-3)+' M'+(lx-ew)+' '+(ey-3)+'l-8-3 M'+(rx+ew)+' '+(ey-3)+'l8-3"/></g>' +
      '<g fill="'+fill+'" fill-opacity="'+op+'" stroke="'+fc+'" stroke-width="3.4">'+lens(lx)+lens(rx)+'</g>';
    if(glint){
      g += '<g class="kgav-gl" fill="none" stroke="#fff" stroke-width="3.6"><path d="M'+(lx-6)+' '+(ey+7)+'l10-14M'+(rx-6)+' '+(ey+7)+'l10-14"/></g>' +
           '<path class="kgav-st" fill="#FFC53D" stroke="#D99B00" stroke-width="1" d="'+starP(rx+ew-1, ey-eh+1, 8)+'"/>';
    }
    if(tint){
      g += '<path d="M'+(lx+6)+' '+(ey-eh+6)+'q5 1 7 4 M'+(rx+6)+' '+(ey-eh+6)+'q5 1 7 4" fill="none" stroke="#e9e7f5" opacity="'+(tint===2?'.55':'.38')+'" stroke-width="2.1"/>';
    }
    return g + '</g>';
  }
  function heartSVG(x, y, s, fill, stroke){
    return '<path transform="translate('+x+' '+y+') scale('+s+')" d="M0 10 C-14 -1 -14 -13 -5 -13 C-1 -13 0 -9 0 -7 C0 -9 1 -13 5 -13 C14 -13 14 -1 0 10 Z" fill="'+fill+'" stroke="'+(stroke||'#b53b5a')+'" stroke-width="1.6"/>';
  }
  function crownSVG(cx, cy, s){
    return '<g transform="translate('+cx+' '+cy+') scale('+s+')">' +
      '<path d="M-20 12 L-24 -8 L-10 2 L0 -14 L10 2 L24 -8 L20 12 Z" fill="#FFD147" stroke="#A86B00" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<rect x="-20" y="9" width="40" height="6" rx="2.5" fill="#F0B11A" stroke="#A86B00" stroke-width="1.8"/>' +
      '<circle cx="0" cy="-14" r="3.6" fill="#FF6B8A" stroke="#A8294A" stroke-width="1.2"/>' +
      '<circle cx="-24" cy="-8" r="3" fill="#63C5FF" stroke="#1E6DA3" stroke-width="1.1"/>' +
      '<circle cx="24" cy="-8" r="3" fill="#63C5FF" stroke="#1E6DA3" stroke-width="1.1"/>' +
      '</g>';
  }
  function scarfSVG(cx, cy, w, c1, c2, stroke){
    stroke = stroke || '#42262b';
    return '<g transform="translate('+cx+' '+cy+')">' +
      '<path d="M'+(-w/2)+' 0 Q0 14 '+(w/2)+' 0 L'+(w/2-2)+' 15 Q0 28 '+(-w/2+2)+' 15 Z" fill="'+c1+'" stroke="'+stroke+'" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M'+(w*0.16)+' 12 L'+(w*0.32)+' 42 L'+(w*0.12)+' 38 L'+(w*0.02)+' 15 Z" fill="'+c1+'" stroke="'+stroke+'" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M'+(-w*0.3)+' 6 Q0 15 '+(w*0.3)+' 6" fill="none" stroke="'+c2+'" stroke-width="3.2" stroke-linecap="round" opacity=".88"/>' +
      '</g>';
  }

  /* 캐릭터별 전용 액세서리 정의: { name, vb, draw(uid) } */
  var CHAR_ACC = {
    student: [
      { name:'둥근 안경',    vb:'78 112 124 56',  draw:function(id){ return glassesSVG(109,171,140,21,18,false,0,false,id); } },
      { name:'사각 안경',    vb:'78 114 124 52',  draw:function(id){ return glassesSVG(109,171,140,21,16,true,0,false,id); } },
      { name:'진주 머리핀',  vb:'54 88 50 40',    draw:function(){ return '<g transform="rotate(-18 79 108)"><rect x="61" y="103" width="36" height="9" rx="4.5" fill="#7068E8" stroke="#3F39A6" stroke-width="1.6"/><circle cx="67" cy="107.5" r="5" fill="#FFFDF5" stroke="#B7AE9B" stroke-width="1.3"/><circle cx="79" cy="107.5" r="5.5" fill="#FFFDF5" stroke="#B7AE9B" stroke-width="1.3"/><circle cx="91" cy="107.5" r="4.6" fill="#FFFDF5" stroke="#B7AE9B" stroke-width="1.3"/></g>'; } },
      { name:'빨간 리본',    vb:'166 56 54 44',   draw:function(){ return '<g transform="rotate(16 192 78)">'+bowSVG(192,76,0.92,'#FF5A79','#FFB3C1','#8A2338')+'</g>'; } },
      { name:'골드 링',      vb:'56 150 156 42',  draw:function(){ return '<g fill="none" stroke="#F0B429" stroke-width="3.6"><circle cx="69" cy="173" r="9"/><circle cx="201" cy="173" r="9"/></g>'; } },
      { name:'헤어밴드',     vb:'56 48 164 62',   draw:function(){ return '<g><path d="M68 106 Q136 28 206 102" fill="none" stroke="#FF99B8" stroke-width="11" stroke-linecap="round"/><path d="M68 106 Q136 28 206 102" fill="none" stroke="#C84E77" stroke-width="2" stroke-linecap="round"/>'+bowSVG(138,62,0.72,'#FF6B9A','#FFD6E4','#9B3056')+'</g>'; } },
      { name:'반짝이 안경',  vb:'78 108 130 60',  draw:function(id){ return glassesSVG(109,171,140,21,18,false,0,true,id); } },
      { name:'꽃잎 별가루',  vb:'20 14 218 110',  draw:function(){ return '<g class="kgav-st"><circle cx="50" cy="48" r="8" fill="#FFB3CC" stroke="#D1567F" stroke-width="1.4"/><circle cx="50" cy="48" r="3" fill="#FFE066"/><circle cx="206" cy="40" r="9" fill="#FFC4D6" stroke="#D1567F" stroke-width="1.4"/><circle cx="206" cy="40" r="3.4" fill="#FFE066"/><path d="'+starP(36,90,9)+'" fill="#FFD54A" stroke="#C98A00" stroke-width="1.2"/><path d="'+starP(214,88,10)+'" fill="#FFD54A" stroke="#C98A00" stroke-width="1.2"/><path d="'+starP(86,26,7)+'" fill="#FF85AD"/></g>'; } }
    ],
    hajun: [
      { name:'뿔테 안경',    vb:'51 108 132 56',  draw:function(id){ return glassesSVG(83,151,136,22,17,true,0,false,id); } },
      { name:'둥근 안경',    vb:'51 108 132 56',  draw:function(id){ return glassesSVG(83,151,136,22,18,false,0,false,id); } },
      { name:'야구 캡',      vb:'32 32 172 78',   draw:function(){ return '<g><path d="M52 96 Q58 40 118 40 Q176 40 182 96 Z" fill="#2F5D9E" stroke="#1B365D" stroke-width="2.6" stroke-linejoin="round"/><path d="M118 40 L118 92" stroke="#1B365D" stroke-width="2" opacity=".4"/><path d="M44 96 Q116 74 194 94 Q158 106 116 100 Q72 106 44 96 Z" fill="#1F4275" stroke="#1B365D" stroke-width="2.4"/><circle cx="118" cy="40" r="4.5" fill="#FFD147" stroke="#A86B00" stroke-width="1.4"/><text x="118" y="76" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">A</text></g>'; } },
      { name:'틴트 선글라스', vb:'51 108 132 56', draw:function(id){ return glassesSVG(83,151,136,22,16,true,1,false,id); } },
      { name:'검정 선글라스', vb:'51 108 132 56', draw:function(id){ return glassesSVG(83,151,136,22,18,false,2,false,id); } },
      { name:'목 헤드폰',    vb:'54 198 130 62',  draw:function(){ return '<g><path d="M68 206 Q118 248 168 206" fill="none" stroke="#303846" stroke-width="8" stroke-linecap="round"/><rect x="58" y="206" width="22" height="32" rx="9" fill="#3B82F6" stroke="#1E3A8A" stroke-width="2.4"/><rect x="156" y="206" width="22" height="32" rx="9" fill="#3B82F6" stroke="#1E3A8A" stroke-width="2.4"/><circle cx="69" cy="222" r="5" fill="#BFDBFE"/><circle cx="167" cy="222" r="5" fill="#BFDBFE"/></g>'; } },
      { name:'네온 바이저',  vb:'50 108 136 52',  draw:function(){ return '<g class="kgav-gl"><path d="M56 122 L178 122 L172 146 Q117 154 62 146 Z" fill="#22D3EE" fill-opacity=".55" stroke="#0E7490" stroke-width="3" stroke-linejoin="round"/><path d="M74 126 L94 144 M112 126 L132 144" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity=".8"/><path d="M56 124 L44 118 M178 124 L190 118" stroke="#0E7490" stroke-width="3.2"/></g>'; } },
      { name:'별가루',       vb:'18 14 200 100',  draw:function(){ return '<g class="kgav-st" fill="#FFC53D" stroke="#D99B00" stroke-width="1.3"><path d="'+starP(40,42,11)+'"/><path d="'+starP(194,34,13)+'"/><path d="'+starP(74,22,7)+'"/><path d="'+starP(198,84,8)+'"/><path d="'+starP(28,84,8)+'"/></g>'; } }
    ],
    /* 토끼(이미 안경 착용) — 귀·목·하늘 소품 */
    rabbit: [
      { name:'핑크 귀 리본',  vb:'130 42 54 44',  draw:function(){ return '<g transform="rotate(14 156 64)">'+bowSVG(156,64,0.88,'#FF7AA8','#FFD1E3','#9E2A55')+'</g>'; } },
      { name:'당근 브로치',   vb:'134 154 44 46', draw:function(){ return '<g transform="translate(156 177) rotate(-18)"><path d="M-8 -8 C-14 -18 -2 -20 0 -10 C2 -20 14 -18 8 -8 Z" fill="#48BB78" stroke="#22543D" stroke-width="1.5"/><path d="M-9 -6 Q0 -10 9 -6 L0 18 Z" fill="#FF8C42" stroke="#9C4221" stroke-width="1.8" stroke-linejoin="round"/><path d="M-4 0 H4 M-2 7 H3" stroke="#C05621" stroke-width="1.4" stroke-linecap="round"/></g>'; } },
      { name:'데이지 화관',   vb:'80 34 100 44',  draw:function(){ return '<g><path d="M88 64 Q130 46 172 64" fill="none" stroke="#48BB78" stroke-width="5" stroke-linecap="round"/>'+[[98,59],[130,51],[162,59]].map(function(p){ return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="8.5" fill="#fff" stroke="#D1D5DB" stroke-width="1.3"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="#FFD147"/>'; }).join('')+'</g>'; } },
      { name:'하늘빛 스카프', vb:'80 132 100 54', draw:function(){ return scarfSVG(130,142,84,'#5BA4FF','#E0F2FE','#1E40AF'); } },
      { name:'베레모',        vb:'86 24 88 52',   draw:function(){ return '<g transform="rotate(-10 130 56)"><ellipse cx="130" cy="56" rx="34" ry="15" fill="#E96A97" stroke="#8C264C" stroke-width="2.4"/><path d="M130 41 Q132 33 136 30" fill="none" stroke="#8C264C" stroke-width="3" stroke-linecap="round"/><path d="M100 62 Q130 68 160 62" fill="none" stroke="#8C264C" stroke-width="2.4"/></g>'; } },
      { name:'별 귀장식',     vb:'76 18 46 46',   draw:function(){ return '<g><path class="kgav-st" d="'+starP(99,40,12)+'" fill="#FFD54A" stroke="#B7791F" stroke-width="1.8"/><circle cx="99" cy="40" r="3.4" fill="#FFFBEB"/></g>'; } },
      { name:'무지개 후광',   vb:'64 4 132 52',   draw:function(){ return '<g class="kgav-gl" fill="none" stroke-width="4.5" stroke-linecap="round"><path d="M74 42 Q130 2 186 42" stroke="#FF6B8A"/><path d="M80 45 Q130 10 180 45" stroke="#FFD147"/><path d="M86 48 Q130 18 174 48" stroke="#63C5FF"/></g>'; } },
      { name:'반짝 클로버',   vb:'32 28 200 110', draw:function(){ return '<g class="kgav-st"><g transform="translate(56 64)"><circle cx="-5" cy="-4" r="6" fill="#4ADE80" stroke="#15803D" stroke-width="1.4"/><circle cx="5" cy="-4" r="6" fill="#4ADE80" stroke="#15803D" stroke-width="1.4"/><circle cx="-5" cy="5" r="6" fill="#4ADE80" stroke="#15803D" stroke-width="1.4"/><circle cx="5" cy="5" r="6" fill="#4ADE80" stroke="#15803D" stroke-width="1.4"/><path d="M0 10 Q4 18 8 19" stroke="#15803D" stroke-width="2" fill="none"/></g><path d="'+starP(206,52,11)+'" fill="#FFE066" stroke="#D99B00" stroke-width="1.4"/><path d="'+starP(216,104,7)+'" fill="#86EFAC" stroke="#15803D" stroke-width="1.2"/></g>'; } }
    ],
    /* 두더지(이미 안경 착용) — 땅속 탐험가 소품 */
    mole: [
      { name:'탐험 안전모',   vb:'84 14 92 52',   draw:function(){ return '<g><path d="M94 56 Q96 22 130 22 Q164 22 166 56 Z" fill="#FACC15" stroke="#854D0E" stroke-width="2.6"/><path d="M88 55 Q130 62 172 55" stroke="#854D0E" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="130" cy="40" r="9" fill="#FEF08A" stroke="#854D0E" stroke-width="2"/><circle cx="130" cy="40" r="4.2" fill="#FFFFFF"/></g>'; } },
      { name:'황금 나비넥타이', vb:'102 126 56 36', draw:function(){ return bowSVG(130,144,0.86,'#F59E0B','#FDE68A','#78350F'); } },
      { name:'도토리 모자',   vb:'84 16 92 50',   draw:function(){ return '<g><path d="M92 56 Q130 18 168 56 Q130 64 92 56 Z" fill="#8B5A2B" stroke="#4A2E14" stroke-width="2.4"/><path d="M130 34 Q134 22 140 19" stroke="#4A2E14" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M106 50 L122 36 M124 54 L144 38 M142 54 L156 44" stroke="#5E3A19" stroke-width="1.6"/></g>'; } },
      { name:'탐정 헌팅캡',   vb:'80 14 100 50',  draw:function(){ return '<g><path d="M90 54 Q102 22 134 22 Q164 22 170 54 Z" fill="#78716C" stroke="#292524" stroke-width="2.4"/><path d="M84 54 Q130 46 176 54 Q130 62 84 54 Z" fill="#57534E" stroke="#292524" stroke-width="2.2"/><path d="M112 36 L148 36 M130 22 L130 52" stroke="#44403C" stroke-width="1.5" stroke-dasharray="3 3"/></g>'; } },
      { name:'빨간 목수건',   vb:'86 126 88 54',  draw:function(){ return scarfSVG(130,136,78,'#EF4444','#FEE2E2','#7F1D1D'); } },
      { name:'작은 랜턴',     vb:'194 94 46 66',  draw:function(){ return '<g transform="translate(216 128)"><path d="M-8 -16 Q0 -26 8 -16" fill="none" stroke="#44403C" stroke-width="2.4"/><rect x="-11" y="-15" width="22" height="5" rx="2" fill="#57534E"/><rect x="-9" y="-10" width="18" height="22" rx="4" fill="#FEF08A" stroke="#78350F" stroke-width="2"/><circle cx="0" cy="1" r="5" fill="#FFFBEB"/><rect x="-12" y="12" width="24" height="5" rx="2" fill="#57534E"/></g>'; } },
      { name:'반짝 곡괭이',   vb:'192 66 56 64',  draw:function(){ return '<g class="kgav-gl" transform="translate(218 100) rotate(24)"><path d="M0 -18 L0 26" stroke="#8B5A2B" stroke-width="5" stroke-linecap="round"/><path d="M-18 -10 Q0 -24 18 -10 Q0 -14 -18 -10 Z" fill="#94A3B8" stroke="#334155" stroke-width="2"/><path class="kgav-st" d="'+starP(14,-16,7)+'" fill="#FFD54A"/></g>'; } },
      { name:'땅속 보석',     vb:'28 32 206 106', draw:function(){ return '<g class="kgav-st"><polygon points="52,58 64,46 76,58 64,76" fill="#38BDF8" stroke="#0369A1" stroke-width="1.8"/><polygon points="200,66 212,52 224,66 212,86" fill="#C084FC" stroke="#6B21A8" stroke-width="1.8"/><path d="'+starP(192,40,9)+'" fill="#FFE066" stroke="#B45309" stroke-width="1.2"/><path d="'+starP(44,104,8)+'" fill="#67E8F9"/></g>'; } }
    ],
    /* 고양이&강아지 듀오 — 쌍둥이/커플 소품 */
    cat: [
      { name:'방울 목걸이',   vb:'56 130 144 42', draw:function(){ return '<g><path d="M62 140 Q76 149 92 140" fill="none" stroke="#EF4444" stroke-width="5" stroke-linecap="round"/><circle cx="77" cy="149" r="7" fill="#FACC15" stroke="#A16207" stroke-width="1.8"/><path d="M158 136 Q174 146 190 136" fill="none" stroke="#3B82F6" stroke-width="5" stroke-linecap="round"/><circle cx="174" cy="145" r="7" fill="#FACC15" stroke="#A16207" stroke-width="1.8"/></g>'; } },
      { name:'쌍둥이 리본',   vb:'46 58 164 40',  draw:function(){ return bowSVG(76,78,0.68,'#FF6B9A','#FFD6E4','#9B3056')+bowSVG(176,72,0.68,'#60A5FA','#DBEAFE','#1E40AF'); } },
      { name:'미니 왕관',     vb:'50 48 156 46',  draw:function(){ return crownSVG(76,74,0.64)+crownSVG(174,68,0.64); } },
      { name:'물고기 핀',     vb:'42 64 56 36',   draw:function(){ return '<g transform="translate(68 82) rotate(-14)"><ellipse cx="0" cy="0" rx="13" ry="8" fill="#38BDF8" stroke="#0369A1" stroke-width="1.8"/><path d="M11 0 L20 -7 L20 7 Z" fill="#0EA5E9" stroke="#0369A1" stroke-width="1.5"/><circle cx="-6" cy="-2" r="2" fill="#0F172A"/></g>'; } },
      { name:'커플 하트',     vb:'102 44 50 44',  draw:function(){ return heartSVG(127,68,1.25,'#FF5A79','#9E2A44'); } },
      { name:'잎사귀 모자',   vb:'56 46 144 40',  draw:function(){ return '<g><path d="M74 82 Q70 60 88 58 Q90 78 74 82 Z" fill="#4ADE80" stroke="#15803D" stroke-width="1.8"/><path d="M174 76 Q170 54 188 52 Q190 72 174 76 Z" fill="#4ADE80" stroke="#15803D" stroke-width="1.8"/></g>'; } },
      { name:'반짝 음표',     vb:'104 28 52 56',  draw:function(){ return '<g class="kgav-st"><path d="M118 70 L118 42 L144 36 L144 64" fill="none" stroke="#7C3AED" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="114" cy="70" r="6" fill="#A78BFA" stroke="#5B21B6" stroke-width="1.6"/><circle cx="140" cy="64" r="6" fill="#A78BFA" stroke="#5B21B6" stroke-width="1.6"/></g>'; } },
      { name:'발자국 반짝이', vb:'28 32 204 82',  draw:function(){ return '<g class="kgav-st"><g transform="translate(52 56)" fill="#F9A8D4" stroke="#BE185D" stroke-width="1.2"><ellipse cx="0" cy="5" rx="7" ry="5"/><circle cx="-7" cy="-3" r="3"/><circle cx="0" cy="-6" r="3"/><circle cx="7" cy="-3" r="3"/></g><g transform="translate(208 54)" fill="#93C5FD" stroke="#1D4ED8" stroke-width="1.2"><ellipse cx="0" cy="5" rx="7" ry="5"/><circle cx="-7" cy="-3" r="3"/><circle cx="0" cy="-6" r="3"/><circle cx="7" cy="-3" r="3"/></g><path d="'+starP(128,44,10)+'" fill="#FFD54A"/></g>'; } }
    ],
    /* 다람쥐(이미 안경 착용) — 숲속 소품 */
    squirrel: [
      { name:'단풍잎 핀',     vb:'116 38 48 44',  draw:function(){ return '<g transform="translate(140 60) rotate(20)"><path d="M0 -14 L4 -4 L14 -6 L8 2 L14 10 L4 8 L0 16 L-4 8 L-14 10 L-8 2 L-14 -6 L-4 -4 Z" fill="#F97316" stroke="#9A3412" stroke-width="1.6" stroke-linejoin="round"/></g>'; } },
      { name:'초록 망토',     vb:'64 128 104 46', draw:function(){ return scarfSVG(112,136,80,'#22C55E','#DCFCE7','#14532D'); } },
      { name:'도토리 베레모', vb:'74 26 84 48',   draw:function(){ return '<g transform="rotate(-12 114 54)"><ellipse cx="114" cy="54" rx="30" ry="14" fill="#9A5B2C" stroke="#4A2710" stroke-width="2.4"/><path d="M114 40 Q118 31 124 28" stroke="#4A2710" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>'; } },
      { name:'체크 목도리',   vb:'68 128 96 50',  draw:function(){ return scarfSVG(114,136,78,'#DC2626','#FDE047','#7F1D1D'); } },
      { name:'솔방울 배지',   vb:'122 146 40 44', draw:function(){ return '<g transform="translate(142 168)"><ellipse cx="0" cy="0" rx="10" ry="14" fill="#92400E" stroke="#451A03" stroke-width="2"/><path d="M-8 -4 L8 -4 M-9 2 L9 2 M-7 8 L7 8 M0 -13 L0 13" stroke="#D97706" stroke-width="1.5"/></g>'; } },
      { name:'들꽃 화관',     vb:'68 38 92 40',   draw:function(){ return '<g><path d="M76 64 Q114 48 152 64" fill="none" stroke="#65A30D" stroke-width="4.5" stroke-linecap="round"/>'+[[86,59,'#FDE047'],[114,52,'#F9A8D4'],[142,59,'#FFFFFF']].map(function(p){ return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="7.5" fill="'+p[2]+'" stroke="#71717A" stroke-width="1.2"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="3" fill="#F59E0B"/>'; }).join('')+'</g>'; } },
      { name:'춤추는 낙엽',   vb:'28 24 196 100', draw:function(){ return '<g class="kgav-st"><path d="M44 50 Q62 34 68 56 Q50 66 44 50 Z" fill="#F97316" stroke="#9A3412" stroke-width="1.6"/><path d="M188 46 Q206 32 212 52 Q196 62 188 46 Z" fill="#EAB308" stroke="#854D0E" stroke-width="1.6"/><path d="M170 98 Q186 86 190 104 Q176 112 170 98 Z" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.5"/></g>'; } },
      { name:'황금 별가루',   vb:'26 16 196 96',  draw:function(){ return '<g class="kgav-st" fill="#FACC15" stroke="#A16207" stroke-width="1.3"><path d="'+starP(48,46,11)+'"/><path d="'+starP(198,38,13)+'"/><path d="'+starP(116,24,8)+'"/><path d="'+starP(204,88,8)+'"/></g>'; } }
    ],
    /* 여우 — 숲속 마법 소품 */
    fox: [
      { name:'여우 가면 핀',  vb:'132 42 52 46',  draw:function(){ return '<g transform="translate(158 64) rotate(18)"><path d="M-12 -10 L-8 6 L0 12 L8 6 L12 -10 L4 -2 L-4 -2 Z" fill="#FFFDF7" stroke="#991B1B" stroke-width="2" stroke-linejoin="round"/><path d="M-7 1 L-3 3 M7 1 L3 3" stroke="#991B1B" stroke-width="1.8"/></g>'; } },
      { name:'금빛 방울',     vb:'104 128 48 40', draw:function(){ return '<g><path d="M106 136 Q128 148 150 136" fill="none" stroke="#B91C1C" stroke-width="5" stroke-linecap="round"/><circle cx="128" cy="148" r="8" fill="#FACC15" stroke="#92400E" stroke-width="2"/><path d="M122 148 H134 M128 148 V154" stroke="#92400E" stroke-width="1.6"/></g>'; } },
      { name:'파란 스카프',   vb:'84 128 88 54',  draw:function(){ return scarfSVG(128,136,78,'#2563EB','#DBEAFE','#1E3A8A'); } },
      { name:'동백꽃 장식',   vb:'72 44 48 48',   draw:function(){ return '<g transform="translate(96 68)"><circle cx="0" cy="-7" r="7" fill="#EF4444"/><circle cx="-7" cy="2" r="7" fill="#EF4444"/><circle cx="7" cy="2" r="7" fill="#EF4444"/><circle cx="-4" cy="8" r="6" fill="#DC2626"/><circle cx="4" cy="8" r="6" fill="#DC2626"/><circle cx="0" cy="1" r="4.5" fill="#FACC15" stroke="#92400E" stroke-width="1.2"/></g>'; } },
      { name:'마법사 모자',   vb:'82 10 92 64',   draw:function(){ return '<g><ellipse cx="128" cy="60" rx="38" ry="10" fill="#4C1D95" stroke="#2E1065" stroke-width="2.4"/><path d="M102 58 L128 14 L154 58 Z" fill="#6D28D9" stroke="#2E1065" stroke-width="2.4" stroke-linejoin="round"/><path d="M108 50 Q128 56 148 50" fill="none" stroke="#FACC15" stroke-width="4"/><path d="'+starP(128,34,6)+'" fill="#FDE047"/></g>'; } },
      { name:'초승달 귀걸이', vb:'64 78 128 40',  draw:function(){ return '<g fill="#FDE047" stroke="#A16207" stroke-width="1.4"><path d="M78 88 A8 8 0 1 0 78 104 A6 6 0 1 1 78 88 Z"/><path d="M178 88 A8 8 0 1 0 178 104 A6 6 0 1 1 178 88 Z"/></g>'; } },
      { name:'푸른 도깨비불', vb:'28 24 204 100', draw:function(){ return '<g class="kgav-gl"><path d="M52 72 Q42 54 54 38 Q68 54 62 72 Q58 80 52 72 Z" fill="#38BDF8" stroke="#0369A1" stroke-width="1.8"/><circle cx="56" cy="64" r="4" fill="#E0F2FE"/><path d="M204 68 Q194 50 206 34 Q220 50 214 68 Q210 76 204 68 Z" fill="#818CF8" stroke="#3730A3" stroke-width="1.8"/><circle cx="208" cy="60" r="4" fill="#E0E7FF"/></g>'; } },
      { name:'별빛 오라',     vb:'28 18 202 104', draw:function(){ return '<g class="kgav-st"><path d="'+starP(48,46,11)+'" fill="#FDE047" stroke="#B45309" stroke-width="1.3"/><path d="'+starP(208,42,12)+'" fill="#93C5FD" stroke="#1D4ED8" stroke-width="1.3"/><path d="'+starP(128,26,8)+'" fill="#C4B5FD"/><path d="'+starP(210,94,8)+'" fill="#FDE047"/></g>'; } }
    ],
    /* 판다 — 대나무 숲 소품 */
    panda: [
      { name:'대나무 잎 핀',  vb:'82 28 52 44',   draw:function(){ return '<g transform="translate(108 50) rotate(-28)"><path d="M-16 4 Q0 -16 18 0 Q0 12 -16 4 Z" fill="#22C55E" stroke="#14532D" stroke-width="2"/><path d="M-10 3 L12 0" stroke="#DCFCE7" stroke-width="1.8" stroke-linecap="round"/><path d="M-2 -4 Q12 -18 18 -6 Q8 2 -2 -4 Z" fill="#4ADE80" stroke="#14532D" stroke-width="1.6"/></g>'; } },
      { name:'빨간 목도리',   vb:'86 128 96 54',  draw:function(){ return scarfSVG(134,136,84,'#EF4444','#FEE2E2','#7F1D1D'); } },
      { name:'미니 삿갓',     vb:'82 18 100 44',  draw:function(){ return '<g><path d="M88 54 L132 22 L176 54 Q132 62 88 54 Z" fill="#E9C46A" stroke="#8C6239" stroke-width="2.4" stroke-linejoin="round"/><path d="M132 22 L114 56 M132 22 L132 58 M132 22 L150 56" stroke="#B68A45" stroke-width="1.4"/></g>'; } },
      { name:'황금 왕관',     vb:'100 16 64 46',  draw:function(){ return crownSVG(132,42,0.88); } },
      { name:'체크 나비넥타이', vb:'102 128 64 36', draw:function(){ return bowSVG(134,146,0.9,'#16A34A','#BBF7D0','#14532D'); } },
      { name:'대나무 안경',   vb:'84 74 96 42',   draw:function(id){ return glassesSVG(112,154,96,17,15,false,0,false,id); } },
      { name:'하트 풍선',     vb:'194 34 52 78',  draw:function(){ return '<g class="kgav-gl"><path d="M220 72 Q214 90 218 108" fill="none" stroke="#64748B" stroke-width="1.8"/>'+heartSVG(220,56,1.35,'#FF5A79','#9E2A44')+'</g>'; } },
      { name:'벚꽃 잎',       vb:'28 24 202 104', draw:function(){ return '<g class="kgav-st"><path d="M48 56 Q56 38 68 50 Q62 66 48 56 Z" fill="#FBCFE8" stroke="#DB2777" stroke-width="1.4"/><path d="M196 42 Q208 26 218 40 Q210 56 196 42 Z" fill="#F9A8D4" stroke="#DB2777" stroke-width="1.4"/><path d="M204 94 Q216 80 222 94 Q214 106 204 94 Z" fill="#FBCFE8" stroke="#DB2777" stroke-width="1.3"/><path d="'+starP(64,104,7)+'" fill="#FDE047"/></g>'; } }
    ]
  };

  function getAccList(cid){
    return CHAR_ACC[cid] || CHAR_ACC.student;
  }
  function activeCharId(a){
    try{
      var cid = (window.VKQ_CHAR_API && VKQ_CHAR_API.get()) || (a && a.gender) || 'student';
      return CHAR_ACC[cid] ? cid : ((a && a.gender) || 'student');
    }catch(e){ return (a && a.gender) || 'student'; }
  }
  function drawCharAcc(cid, idx, uid){
    var list = getAccList(cid);
    var item = list[idx];
    return item ? item.draw(uid || ('acc' + cid + idx)) : '';
  }
  function accThumbSVG(cid, idx){
    var list = getAccList(cid);
    var item = list[idx];
    if(!item) return '<span class="kgav-ic" aria-hidden="true">∅</span>';
    return '<svg class="kgav-acc-thumb" viewBox="'+item.vb+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+item.draw('th'+cid+idx)+'</svg>';
  }

  var draft = null, session = null, host = null, opener = null, onSave = null, serial = 0;
  var curTab = 1, TABS = [['캐릭터','🙋'],['외모','🎨'],['옷','👕'],['소품','🎀']];
  var hist = [], hi = -1, onlyOwned = false;

  function bounded(n, max, fallback) {
    return Number.isInteger(n) && n >= 0 && n < max ? n : fallback;
  }
  function clean(a) {
    if (!a || typeof a !== 'object' || (a.version !== 1 && a.version !== 2) || (a.gender !== 'student' && a.gender !== 'hajun')) return null;
    var extras=Array.isArray(a.extra)?a.extra:[];
    if(a.version===1) extras=extras.filter(function(n){return n===1||n===2;}).map(function(n){return n-1;});
    extras=extras.filter(function(n){return bounded(n,8,-1)!==-1;}).slice(0,1);
    return {version:2,gender:a.gender,look:bounded(a.look,4,0),outfit:bounded(a.outfit,4,0),extra:extras};
  }
  function getRaw(){ return window.KGShop ? KGShop.get(KEY) : window.localStorage.getItem(KEY); }
  function putRaw(v){ try{ if(window.KGShop) KGShop.put(KEY,v); else window.localStorage.setItem(KEY,v); }catch(_){} }
  function read() {
    try {
      var raw=JSON.parse(getRaw()), profile=clean(raw);
      if(profile && raw.version===1){
        putRaw(JSON.stringify(profile));
      }
      return profile||session;
    } catch (_) { return session; }
  }
  function artLayer(a, g, id, base) {
    var hairFilter = hairFilters[a.gender === 'student' ? 0 : 1][a.look];
    var colors=[['#638477','#769386','#4c6d64'],['#445976','#5e7190','#344963'],['#77937d','#8ea792','#5b7867'],['#a3866e','#b69a80','#866a55']];
    var c=colors[a.outfit], hoodie='';
    if(a.gender==='hajun'){
      var outline='M8 281Q12 250 40 231Q61 217 82 208L88 198Q94 198 96 210L99 216Q118 231 142 213L148 199Q153 196 158 205L162 210Q186 221 204 238Q219 255 224 282Q193 296 120 296Q50 296 8 281Z';
      hoodie='<defs><clipPath id="'+id+'hood"><path d="'+outline+'"/></clipPath><pattern id="'+id+'hoodgrain" width="7" height="6" patternUnits="userSpaceOnUse"><path d="M1 1l1 1m3 1 1 1M2 5h1" stroke="#fff9dd" stroke-width=".6" opacity=".15"/><path d="M6 1h1M1 3h1" stroke="#41342f" stroke-width=".6" opacity=".14"/></pattern></defs>'+
        '<g clip-path="url(#'+id+'hood)"><path d="'+outline+'" fill="'+c[0]+'"/>'+
        '<path d="'+outline+'" fill="url(#'+id+'hoodgrain)"/>'+
        '<path d="M80 214Q77 228 90 245Q106 251 120 263Q138 247 151 244Q161 231 161 213L151 200Q150 208 143 215Q118 236 98 219Q92 215 91 202Z" fill="'+c[1]+'" stroke="'+c[2]+'" stroke-width="2.1" stroke-linejoin="round"/>'+
        '<path d="M93 229Q108 240 120 250Q135 241 148 227M54 241q-10 15-11 43m131-43q10 17 12 44" fill="none" stroke="'+c[2]+'" stroke-width="1.7" stroke-linecap="round" opacity=".75"/>'+
        '<path d="M103 244q1 16-3 28m36-28q-1 17 3 28" fill="none" stroke="#e7dec8" stroke-width="2.5" stroke-linecap="round"/>'+
        '<path d="m100 272-.5 3m39.5-3 .5 3M87 288 99 278h42l12 10" fill="none" stroke="'+c[2]+'" stroke-width="1.7"/></g>'+
        '<path d="'+outline+'" fill="none" stroke="#5d5252" stroke-width="1.6" stroke-linejoin="round"/>';
    }
    var eye=['','#f3b46f','#acbadf','#b9c885'][a.look];
    var irises=eye?g.iris.map(function(pt){
      return '<ellipse cx="'+pt[0]+'" cy="'+pt[1]+'" rx="5.8" ry="7.7" fill="'+eye+'" fill-opacity=".28" style="mix-blend-mode:screen"/>';
    }).join(''):'';
    var headOnly = a.gender==='hajun' ? '<clipPath id="'+id+'head"><path d="M0 0H229V194H144Q141 197 141 207L143 213Q119 226 99 216L98 207Q98 198 94 194H0Z"/></clipPath>' : '';
    return '<defs><g id="'+id+'b">'+base+'</g><clipPath id="'+id+'h"><path clip-rule="evenodd" d="'+g.hair+'"/></clipPath><clipPath id="'+id+'c"><path d="'+g.cloth+'"/></clipPath>'+headOnly+'</defs><use href="#'+id+'b"'+(headOnly?' clip-path="url(#'+id+'head)"':'')+'/>'+
      (hairFilter?'<g clip-path="url(#'+id+'h)"><use href="#'+id+'b" style="filter:'+hairFilter+'"/></g>':'')+
      irises+(a.gender==='hajun'?hoodie:a.outfit?'<g clip-path="url(#'+id+'c)"><use href="#'+id+'b" style="filter:'+g.clothing[a.outfit]+'"/></g>':'');
  }
  function eyewear(a, g, id){
    if(!a.extra || !a.extra.length) return '';
    return drawCharAcc(a.gender, a.extra[0], id);
  }
  function art(a,p) {
    try{
      var cid = (window.VKQ_CHAR_API && VKQ_CHAR_API.get()) || a.gender;
      if(cid && cid !== 'student' && cid !== 'hajun' && window.VKQ_CHAR_API){
        return VKQ_CHAR_API.svg(cid, a.look || 0, (a.extra && a.extra.length) ? a.extra[0] : -1);
      }
    }catch(e){}
    var g=geom[a.gender], id='kgav'+(++serial);
    if (typeof poseSVG !== 'function') return '';
    return poseSVG(a.gender,p,id).replace(/<image\b[^>]*\/>/,function(base){return artLayer(a,g,id,base);})
      .replace('</svg>',eyewear(a,g,id)+(p==='plain'?
        '<g transform="translate('+(a.gender==='student'?197:174)+' '+(a.gender==='student'?128:128)+')"><g class="score-drop score-sweat"><path d="M0 1c2 5 5 8 5 12a5 5 0 0 1-10 0c0-4 3-7 5-12Z" fill="#72bdea" stroke="#4e91c7" stroke-width="1"/></g></g>':'')+'</svg>');
  }
  var labels = {joy:'매우 기쁜 표정',glad:'조금 기쁜 표정',plain:'잔잔한 표정, 천천히 흐르는 땀 한 방울',down:'땀 한 방울을 흘리는 표정',sad:'두 눈에서 눈물이 흐르는 표정'};
  function renderResult(pct) {
    var a=read();
    if(!a) return '';
    var p=pct===100?'joy':pct>=80?'glad':pct>=50?'plain':pct>=30?'down':'sad';
    return '<div class="score-portrait kgav-result" data-pose="'+p+'" role="img" aria-label="'+labels[p]+'">'+art(a,p)+'</div>';
  }
  function snapDraft(){ return JSON.stringify({gender:draft.gender, look:draft.look, outfit:draft.outfit, extra:(draft.extra||[]).slice()}); }
  function pushHist(){ try{ var k=snapDraft(); if(hist[hi]===k) return; hist=hist.slice(0,hi+1); hist.push(k); hi=hist.length-1; }catch(e){} }
  function applyHist(){ try{ var o=JSON.parse(hist[hi]); draft.gender=o.gender; draft.look=o.look; draft.outfit=o.outfit; draft.extra=o.extra||[]; }catch(e){} }
  function sameAsSaved(){
    var a=clean(draft), b=read();
    if(!a||!b) return false;
    return a.gender===b.gender && a.look===b.look && a.outfit===b.outfit && (a.extra||[]).join(',')===(b.extra||[]).join(',');
  }
  function keyOf(k,i,gender){ return k==='look'?'look:'+gender+':'+i:k+':'+i; }
  function owned(k){ return !window.KGShop || KGShop.owns(k); }
  function missing(){
    var out=[]; if(!draft) return out;
    [['look',draft.look],['outfit',draft.outfit],['extra',(draft.extra||[])[0]]].forEach(function(p){ if(p[1]===undefined) return; var k=keyOf(p[0],p[1],draft.gender); if(!owned(k)) out.push(k); });
    return out;
  }
  var asking=false;
  function totalXP(){ try{ return parseInt(localStorage.getItem('vkq_v1.v1.xp')||'0', 10)||0; }catch(e){ return 0; } }
  function renderEditor() {
    var a=draft||read()||{version:2,gender:'student',look:0,outfit:0,extra:[]};
    var g=a.gender==='student'?0:1;
    var cid=activeCharId(a);
    var tab=Math.max(0, Math.min(3, curTab));
    var items;
    if(tab===0){
      var cl = window.VKQ_CHARS || [];
      items = cl.length ? cl.map(function(c, i){ return ['char', i, c.name, c.icon]; }) : [['gender',0,'여학생','🙋‍♀️'],['gender',1,'남학생','🙋‍♂️']];
    }
    else if(tab===1) items=looks[g].map(function(n,i){ return ['look',i,n,'sw:g'+g+'-'+i]; });
    else if(tab===2) items=outfits.map(function(n,i){ return ['outfit',i,n,'sw:o-'+i]; });
    else {
      var accList = getAccList(cid);
      items = [['extra', 0, '소품 없음', 'none']].concat(accList.map(function(ac, i){
        return ['extra', i + 1, ac.name, 'acc:' + cid + ':' + i];
      }));
    }
    var cards=items.filter(function(it){ return !onlyOwned || it[0]==='gender' || (it[0]==='extra'&&!it[1]) || owned(keyOf(it[0],it[0]==='extra'?it[1]-1:it[1],a.gender)); }).map(function(it){
      var key=it[0], idx=it[1], name=it[2], vis=it[3], on=false;
      if(key==='char'){ var _cm = (window.VKQ_CHARS||[])[idx]; on = _cm && window.VKQ_CHAR_API ? VKQ_CHAR_API.get()===_cm.id : false; }
      else if(key==='gender') on=(g===idx);
      else if(key==='look') on=(a.look===idx);
      else if(key==='outfit') on=(a.outfit===idx);
      else on=(idx===0 ? (a.extra||[]).length===0 : (a.extra||[])[0]===idx-1);
      var icon;
      if(vis.indexOf('sw:')===0) icon = '<i class="kgav-sw big kgav-sw-'+vis.slice(3)+'" aria-hidden="true"></i>';
      else if(vis==='none') icon = '<span class="kgav-ic" aria-hidden="true">∅</span>';
      else if(vis.indexOf('acc:')===0){ var ap=vis.split(':'); icon = accThumbSVG(ap[1], Number(ap[2])); }
      else icon = '<span class="kgav-ic" aria-hidden="true">'+vis+'</span>';
      var _cm2 = key==='char' ? (window.VKQ_CHARS||[])[idx] : null;
      var free=key==='gender'||(key==='char'&&_cm2&&_cm2.price===0)||(key==='extra'&&!idx), sk=free?'':(key==='char'&&_cm2?'char:'+_cm2.id:keyOf(key,key==='extra'?idx-1:idx,a.gender)), own=free||owned(sk), mv=key==='extra'&&idx>=7;
      return '<button type="button" role="option" aria-selected="'+on+'" class="kgav-card'+(on?' on':'')+(own?'':' lock')+'" data-av-act="avatar-'+key+'" data-choice="'+idx+'">'+
        (on?'<span class="kgav-chk" aria-hidden="true">✓</span>':'')+(mv?'<span class="kgav-dot" role="img" aria-label="움직임 있음"></span>':'')+
        '<span class="kgav-thumb">'+icon+'</span><span class="kgav-name">'+name+'</span><span class="kgav-own">'+(own?(on||!window.KGShop?'':KGShop.hanger+' ')+'보유중':'💎 '+KGShop.price(sk))+'</span></button>';
    }).join('');
    var tabs='<div class="kgav-tabs" role="tablist" aria-label="꾸미기 종류">'+TABS.map(function(t,i){
      return '<button type="button" role="tab" data-av-act="avatar-tab" data-choice="'+i+'" aria-selected="'+(i===tab)+'"><span class="kgav-tic" aria-hidden="true">'+t[1]+'</span><span class="kgav-ttx">'+t[0]+'</span></button>';
    }).join('')+'</div>';
    var filter = tab===0 ? '' : '<div class="kgav-filter"><span>보유한 아이템만 보기</span><button type="button" role="switch" aria-checked="'+onlyOwned+'" aria-label="보유한 아이템만 보기" class="kgav-tog'+(onlyOwned?' on':'')+'" data-av-act="avatar-only"><i></i></button></div>';
    var same = sameAsSaved(), miss = missing(), sum = miss.reduce(function(n,k){ return n+KGShop.price(k); },0), bal = window.KGShop ? KGShop.sync().dia : 0, short = sum>bal;
    var ctaTx = same?'현재 모습':sum?(short?'다이아 '+(sum-bal)+'개 더 필요해요':'💎 '+sum+'에 사서 적용하기'):'이 모습으로 적용하기';
    var lvl = Math.floor(totalXP()/100)+1;
    var noUndo = hi<=0, noRedo = hi>=hist.length-1;
    return '<dialog class="kgav-dialog kgav-studio" aria-labelledby="kgav-title">'+
      '<div class="kgav-top"><button type="button" class="kgav-back" data-av-act="avatar-close" aria-label="닫기">‹</button><h2 id="kgav-title">꾸미기</h2><span class="kgav-lv" aria-label="학습 수준">Lv.<b>'+lvl+'</b></span>'+(window.KGShop?'<button type="button" class="kgav-shop" data-av-act="avatar-shop" aria-label="상점과 컬렉션 열기, 다이아 '+bal+'개">🛍 상점 · 💎 '+bal.toLocaleString('ko-KR')+'</button>':'')+'</div>'+
      '<div class="kgav-stage"><span class="kgav-beam" aria-hidden="true"></span><span class="kgav-floor" aria-hidden="true"></span>'+
        '<div class="kgav-rail" role="group" aria-label="되돌리기·무작위">'+
          '<button type="button" data-av-act="avatar-undo" aria-label="되돌리기"'+(noUndo?' disabled':'')+'>↶</button>'+
          '<button type="button" data-av-act="avatar-redo" aria-label="다시 하기"'+(noRedo?' disabled':'')+'>↷</button>'+
          '<button type="button" data-av-act="avatar-rand" aria-label="무작위로 꾸미기">⤨</button>'+
        '</div>'+
        '<div class="kgav-preview" role="img" aria-label="선택한 캐릭터 미리 보기">'+art(a,'glad')+'</div>'+
      '</div>'+
      tabs +
      '<div class="kgav-scroll" tabindex="-1">'+ filter +'<div class="kgav-grid'+(onlyOwned?' only':'')+'" role="listbox" aria-label="'+TABS[tab][0]+' 아이템">'+cards+'</div></div>'+
      '<div class="kgav-footer"><button type="button" class="kgav-apply" data-av-act="avatar-save"'+(same||short?' disabled':'')+'>'+ctaTx+'</button></div>'+(asking&&miss.length?KGShop.ask(miss,'av'):'')+'</dialog>';
  }
  function close() {
    var dialog = host && host.querySelector('dialog');
    if(dialog && dialog.open) dialog.close();
    if(host) host.hidden=true;
    if(opener && opener.isConnected) opener.focus({preventScroll:true});
    opener=null; draft=null; onSave=null;
  }
  function refresh(t) {
    if(!host || host.hidden) return;
    var dialog = host.querySelector('dialog');
    var top = dialog && dialog.scrollTop;
    var act=t && t.getAttribute('data-av-act'), choice=t && t.getAttribute('data-choice');
    if(dialog && dialog.open) dialog.close();
    host.classList.toggle('again',!!dialog);
    var sc=dialog&&dialog.querySelector('.kgav-scroll'), st=sc&&act!=='avatar-tab'?sc.scrollTop:0;
    host.innerHTML=renderEditor();
    dialog=host.querySelector('dialog');
    if(typeof dialog.showModal==='function') dialog.showModal(); else dialog.setAttribute('open','');
    dialog.addEventListener('cancel',function(ev){ev.preventDefault(); if(asking){asking=false; refresh();} else close();});
    if(act){
      var b=Array.prototype.find.call(dialog.querySelectorAll('button'),function(n){return n.getAttribute('data-av-act')===act&&n.getAttribute('data-choice')===choice;});
      if(b) b.focus({preventScroll:true});
    }
    if(top) dialog.scrollTop=top;
    if(st) dialog.querySelector('.kgav-scroll').scrollTop=st;
    if(asking){ var yb=dialog.querySelector('[data-av="ask-yes"]'); if(yb) yb.focus({preventScroll:true}); }
  }
  function open(cb) {
    opener=document.activeElement;
    onSave=typeof cb==='function'?cb:null;
    draft=read()||{version:2,gender:'student',look:0,outfit:0,extra:[]};
    hist=[snapDraft()]; hi=0; onlyOwned=false;
    if(!host){
      host=document.createElement('div'); host.id='kgav-root'; document.body.appendChild(host);
      host.addEventListener('click',function(ev){
        var q=ev.target.closest('[data-av]');
        if(q){ ev.preventDefault(); asking=false; if(q.getAttribute('data-av')==='ask-yes'){ if(KGShop.buy(missing())){ var okd=clean(draft), cb0=onSave; session=okd; putRaw(JSON.stringify(okd)); refresh(); KGShop.say('사서 적용했어요!'); if(cb0) cb0(); else if(window.render) render(); return; } KGShop.say('다이아가 부족해요.'); } refresh(); return; }
        var b=ev.target.closest('[data-av-act]');
        if(b) {ev.preventDefault(); handleAction(b.getAttribute('data-av-act'),b);}
      });
    }
    host.classList.remove('again'); host.innerHTML=''; asking=false; host.hidden=false; refresh();
  }
  function handleAction(act,t) {
    if(act==='avatar-open'){open(); return true;}
    if(!draft || !/^avatar-(close|save|shop|gender|char|look|outfit|extra|tab|undo|redo|rand|only)$/.test(act||'')) return false;
    var n=t&&t.dataset?Number(t.dataset.choice):NaN;
    if(act==='avatar-tab'){ if(bounded(n,4,-1)!==-1) curTab=n; refresh(t); return true; }
    if(act==='avatar-undo'){ if(hi>0){ hi--; applyHist(); refresh(t); } return true; }
    if(act==='avatar-redo'){ if(hi<hist.length-1){ hi++; applyHist(); refresh(t); } return true; }
    if(act==='avatar-rand'){ draft.look=Math.floor(Math.random()*4); draft.outfit=Math.floor(Math.random()*4); var rr=Math.floor(Math.random()*9); draft.extra=rr?[rr-1]:[]; pushHist(); refresh(t); return true; }
    if(act==='avatar-only'){ onlyOwned=!onlyOwned; refresh(t); return true; }
    if(act==='avatar-close'){close();return true;}
    if(act==='avatar-shop'){KGShop.open('char');return true;}
    if(act==='avatar-save'&&missing().length){asking=true;refresh();return true;}
    if(act==='avatar-save') {
      session=clean(draft);
      putRaw(JSON.stringify(session));
      var cb=onSave; close(); if(cb)cb(); return true;
    }
    if(act==='avatar-char'){
      var _cl = window.VKQ_CHARS || [];
      var _ch = _cl[n];
      if(_ch && window.VKQ_CHAR_API){
        if(!VKQ_CHAR_API.owns(_ch.id)){
          if(window.KGShop && KGShop.buy(['char:' + _ch.id])){
            KGShop.say(_ch.name + ' 캐릭터를 구매했어요!');
          } else {
            if(window.KGShop) KGShop.say('다이아가 부족해요! (💎 ' + _ch.price + ' 필요)');
            return true;
          }
        }
        VKQ_CHAR_API.set(_ch.id);
        if(_ch.id === 'student' || _ch.id === 'hajun') draft.gender = _ch.id;
        pushHist(); refresh(t); return true;
      }
      return true;
    }
    if(act==='avatar-gender'&&bounded(n,2,-1)!==-1) {
      var gender = n?'hajun':'student';
      if(draft.gender!==gender){ draft.gender=gender; draft.look=0; }
    } else if(act==='avatar-look'&&bounded(n,4,-1)!==-1) draft.look=n;
    else if(act==='avatar-outfit'&&bounded(n,4,-1)!==-1) draft.outfit=n;
    else if(act==='avatar-extra'&&bounded(n,9,-1)!==-1) draft.extra=n?[n-1]:[];
    pushHist(); refresh(t);return true;
  }
  function artHTML(mood){ var a=read(); return a? art(a, mood||'glad') : ''; }
  function thumbHTML(w,mood,who,h){
    var a=clean(who)||read()||{version:2,gender:'student',look:0,outfit:0,extra:[]};
    return '<span class="kgav-mini"'+(w?' style="width:'+w+'px;height:'+(h||w)+'px"':'')+' aria-hidden="true">'+art(a,mood||'glad')+'</span>';
  }
  function wear(a){ var c=clean(a); if(!c) return false; session=c; putRaw(JSON.stringify(c)); if(draft){ draft=clean(c); pushHist(); } return true; }

  window.VKQ_CHAR_ACC = {
    map: CHAR_ACC,
    list: getAccList,
    draw: drawCharAcc,
    thumb: accThumbSVG,
    name: function(cid, idx){ var l = getAccList(cid); return l[idx] ? l[idx].name : ''; }
  };
  window.V2Avatar={thumbHTML:thumbHTML,wear:wear,isOpen:function(){return !!(host&&!host.hidden&&draft);},reload:function(){refresh();},open:open,renderEditor:renderEditor,handleAction:handleAction, hasSaved:function(){return !!read();},renderResult:renderResult,artHTML:artHTML};
}());


/* === 8종 캐릭터 확장 + 캐릭터별 고유 액세서리 + 머리색 전영역 보정 === */
(function(){
  'use strict';
  var CHAR_META = [
    { id: 'student',  name: '여학생',   price: 0,   icon: '🙋‍♀️', img: null },
    { id: 'hajun',    name: '남학생',   price: 0,   icon: '🙋‍♂️', img: null },
    { id: 'rabbit',   name: '토끼',     price: 120, icon: '🐰',   img: 'img/mascot-awake.webp' },
    { id: 'mole',     name: '두더지',   price: 120, icon: '🦫',   img: 'img/mole_awake.webp' },
    { id: 'cat',      name: '고양이',   price: 140, icon: '🐱',   img: 'img/mem_awake.webp' },
    { id: 'squirrel', name: '다람쥐',   price: 140, icon: '🐿️',  img: 'img/relay_awake.webp' },
    { id: 'fox',      name: '여우',     price: 160, icon: '🦊',   img: 'img/pet_awake.webp' },
    { id: 'panda',    name: '판다',     price: 180, icon: '🐼',   img: 'img/claw_awake.webp' }
  ];
  var CHAR_MAP = {};
  CHAR_META.forEach(function(c){ CHAR_MAP[c.id] = c; });
  window.VKQ_CHARS = CHAR_META;
  var SEL_KEY = 'vkq_v1.v1.avatar.char.v1';

  function getChar(){
    try{
      var v = (window.KGShop ? KGShop.get(SEL_KEY) : localStorage.getItem(SEL_KEY)) || 'student';
      return CHAR_MAP[v] ? v : 'student';
    }catch(e){ return 'student'; }
  }
  function setChar(id){
    if(!CHAR_MAP[id]) return false;
    try{
      if(window.KGShop) KGShop.put(SEL_KEY, id);
      else localStorage.setItem(SEL_KEY, id);
    }catch(e){}
    return true;
  }
  function ownsChar(id){
    var m = CHAR_MAP[id]; if(!m) return false;
    if(m.price <= 0) return true;
    try{ return window.KGShop ? KGShop.owns('char:' + id) : false; }catch(e){ return false; }
  }
  function animalSVG(id, look, extraIdx){
    var m = CHAR_MAP[id]; if(!m || !m.img) return '';
    var filt = ['', 'sepia(.32) saturate(1.25) brightness(1.02)', 'saturate(.25) brightness(.86)', 'hue-rotate(28deg) saturate(.88) brightness(1.08)'][look || 0] || '';
    var acc = '';
    if(typeof extraIdx === 'number' && extraIdx >= 0 && extraIdx <= 7 && window.VKQ_CHAR_ACC){
      acc = window.VKQ_CHAR_ACC.draw(id, extraIdx, 'ca' + id + extraIdx);
    }
    return '<svg viewBox="0 0 260 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+m.name+'">' +
      '<image href="'+m.img+'" width="260" height="260" preserveAspectRatio="xMidYMid meet"'+(filt?' style="filter:'+filt+'"':'')+'/>' +
      acc + '</svg>';
  }
  window.VKQ_CHAR_API = {
    list: CHAR_META,
    get: getChar,
    set: setChar,
    owns: ownsChar,
    svg: animalSVG,
    accList: function(id){ return window.VKQ_CHAR_ACC ? window.VKQ_CHAR_ACC.list(id || getChar()) : []; },
    accName: function(id, idx){ return window.VKQ_CHAR_ACC ? window.VKQ_CHAR_ACC.name(id || getChar(), idx) : ''; },
    accThumb: function(id, idx){ return window.VKQ_CHAR_ACC ? window.VKQ_CHAR_ACC.thumb(id || getChar(), idx) : ''; }
  };
})();
