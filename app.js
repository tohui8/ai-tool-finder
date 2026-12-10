/* =========================================================
   AI 툴 파인더 — app.js
   데이터 · 필터 · 비교 · 프롬프트 생성
   ========================================================= */
(function () {
  "use strict";

  /* -----------------------------------------------------
     0. 설정 (바꿀 값은 여기 한 곳에만)
     - promptPackUrl: 유료 프롬프트 팩 결제 페이지(리틀리 등) 주소.
                      비워 두면 '자세히 보기'를 눌렀을 때 "곧 오픈" 안내가 뜹니다.
     - channelUrl:    소식 채널(뉴스레터·인스타·스레드) 주소. 비워 두면 '준비 중' 안내가 뜹니다.
     - channelLabel:  채널 버튼 문구.
     - affiliate:     툴 id별 제휴(파트너스) 링크. 넣은 툴만 카드 버튼이 그 링크로 바뀝니다.
                      예) { krea: "https://...", elevenlabs: "https://..." }
     ----------------------------------------------------- */
  var CONFIG = {
    promptPackUrl: "https://litt.ly/isuyeon682/sale/mbm3d1l",
    channelUrl: "https://www.instagram.com/isuyeon682/",
    channelLabel: "인스타 @isuyeon682 바로가기",
    affiliate: {
      // Gamma 제휴 프로그램(PartnerStack 승인 2026-12-09, 첫해 매출 25%)
      gamma: "https://try.gamma.app/h1ligd4f6gya"
    }
  };

  /* -----------------------------------------------------
     1. 툴 데이터
     요금제·무료 범위는 2026-12-06 공식 페이지 기준으로 확인한 내용.
     수치는 바뀔 수 있으므로 사이트에서도 "확인" 안내를 함께 노출한다.
     ----------------------------------------------------- */
  var CATS = {
    writing: { label: "글쓰기·리서치", short: "글쓰기" },
    image: { label: "이미지·디자인", short: "이미지" },
    video: { label: "영상·오디오", short: "영상" },
    code: { label: "코딩·자동화", short: "코딩" }
  };

  var PRICE = {
    free: { label: "완전 무료", cls: "badge-free" },
    freemium: { label: "무료 플랜 있음", cls: "badge-freemium" },
    paid: { label: "유료 전용", cls: "badge-paid" }
  };

  var KO = {
    full: { label: "한국어 지원", cls: "" },
    partial: { label: "한국어 부분 지원", cls: "partial" }
  };

  var TOOLS = [
    {
      id: "chatgpt", name: "ChatGPT", maker: "OpenAI", cat: "writing", price: "freemium", ko: "full",
      officialUrl: "https://chatgpt.com",
      affiliateUrl: "",
      featured: false,
      tagline: "무료로도 대화·요약·번역·이미지까지, 가장 무난한 시작점",
      features: ["대화·문서 요약·번역·아이디어 발상", "PDF·표 파일을 올려 내용 분석", "이미지 생성과 음성 대화"],
      free: "무료 플랜으로 기본 모델을 사용할 수 있고 사용량 한도가 있습니다. 상위 모델과 한도 확대는 유료입니다.",
      tags: ["챗봇", "글쓰기", "요약", "번역", "무료", "GPT"]
    },
    {
      id: "claude", name: "Claude", maker: "Anthropic", cat: "writing", price: "freemium", ko: "full",
      officialUrl: "https://claude.ai",
      affiliateUrl: "",
      featured: false,
      tagline: "긴 문서를 통째로 넣고 다듬는 글쓰기에 강한 모델",
      features: ["긴 글·계약서·논문을 통째로 읽고 정리", "톤·형식에 맞춘 첨삭과 다시 쓰기", "표·문서·간단한 화면을 만들어 보여줌"],
      free: "무료 플랜으로 대화와 파일 분석을 사용할 수 있고, 하루 사용량 한도가 있습니다.",
      tags: ["글쓰기", "첨삭", "문서", "요약", "클로드"]
    },
    {
      id: "gemini", name: "Gemini", maker: "Google", cat: "writing", price: "freemium", ko: "full",
      officialUrl: "https://gemini.google.com",
      affiliateUrl: "",
      featured: false,
      tagline: "구글 계정만 있으면 바로, 검색·지메일·드라이브와 연결",
      features: ["구글 검색 결과를 붙여서 답변", "지메일·드라이브·캘린더 연동(설정 시)", "이미지·짧은 영상 생성 일부"],
      free: "무료로 사용할 수 있고 기능별 한도가 있습니다. 더 큰 한도는 Google AI 유료 플랜에서 열립니다.",
      tags: ["챗봇", "구글", "검색", "글쓰기", "제미나이"]
    },
    {
      id: "perplexity", name: "Perplexity", maker: "Perplexity AI", cat: "writing", price: "freemium", ko: "full",
      officialUrl: "https://www.perplexity.ai",
      affiliateUrl: "",
      featured: true,
      tagline: "출처 링크가 붙은 검색형 AI, 리서치 시작점으로",
      features: ["답변마다 출처 링크를 함께 표시", "최신 뉴스·가격·제품 비교 조사", "후속 질문으로 파고들기"],
      free: "무료로 출처가 붙은 답변을 쓸 수 있습니다. 심층 리서치와 상위 모델은 유료입니다.",
      tags: ["검색", "리서치", "출처", "뉴스", "조사"]
    },
    {
      id: "notebooklm", name: "NotebookLM", maker: "Google (Gemini Notebook)", cat: "writing", price: "free", ko: "full",
      officialUrl: "https://notebooklm.google.com",
      affiliateUrl: "",
      featured: false,
      tagline: "내가 올린 자료만 근거로 답하는 노트북, 오디오 요약까지",
      features: ["PDF·문서·유튜브 링크를 소스로 등록", "내 자료 안에서만 답하고 인용을 표시", "오디오 개요로 대화형 요약 생성(한국어 지원)"],
      free: "무료로 사용합니다. 구글 안내 기준 개인 계정은 노트북 100개·소스 50개, 하루 채팅 50회·오디오 3개 수준입니다.",
      tags: ["요약", "노트", "PDF", "공부", "오디오", "무료"]
    },
    {
      id: "deepseek", name: "DeepSeek", maker: "DeepSeek", cat: "writing", price: "free", ko: "full",
      officialUrl: "https://chat.deepseek.com",
      affiliateUrl: "",
      featured: false,
      tagline: "추론형 모델을 웹에서 무료로, 한국어도 무난",
      features: ["수학·논리·코드 문제 풀이에 강한 추론 모델", "웹·앱 채팅 무료 사용", "API는 별도 유료"],
      free: "웹·앱 채팅은 무료입니다. 개발자용 API 사용은 유료입니다.",
      tags: ["추론", "무료", "수학", "코드", "딥시크"]
    },
    {
      id: "canva", name: "Canva", maker: "Canva", cat: "image", price: "freemium", ko: "full",
      officialUrl: "https://www.canva.com/ko_kr/",
      affiliateUrl: "",
      featured: true,
      tagline: "디자인 초보도 카드뉴스·썸네일을 뽑는 편집 도구",
      features: ["템플릿으로 카드뉴스·썸네일·발표자료 제작", "Magic Studio로 배경 제거·이미지 생성", "인스타·블로그 규격 프리셋"],
      free: "무료 플랜에 기본 템플릿과 AI 기능 일부가 포함됩니다. 프리미엄 소재와 워터마크 제거는 유료입니다.",
      tags: ["디자인", "카드뉴스", "썸네일", "템플릿", "캔바"]
    },
    {
      id: "gamma", name: "Gamma", maker: "Gamma", cat: "image", price: "freemium", ko: "full",
      officialUrl: "https://gamma.app",
      affiliateUrl: "",
      featured: true,
      tagline: "주제 한 줄로 발표자료·문서·웹페이지 초안을 만드는 AI",
      features: ["주제나 개요를 넣으면 슬라이드·문서·카드뉴스 초안 생성", "PPTX·PDF로 내보내 파워포인트·구글 슬라이드에서 마무리 편집", "AI 에이전트로 카드 추가·레이아웃·이미지 바꾸기"],
      free: "무료 플랜은 가입할 때 400 크레딧을 주고 매달 다시 채워지지 않습니다. 한 번에 슬라이드 10장까지 생성되고, 공유·내보내기 결과물에는 'Made with Gamma' 표시가 붙습니다. 크레딧은 친구 추천(1명당 200)으로 더 모을 수 있습니다(2026-12 Gamma 도움말 기준).",
      tags: ["프레젠테이션", "PPT", "발표자료", "슬라이드", "문서", "카드뉴스", "감마"]
    },
    {
      id: "krea", name: "Krea", maker: "Krea AI", cat: "image", price: "freemium", ko: "partial",
      officialUrl: "https://www.krea.ai",
      affiliateUrl: "",
      featured: true,
      tagline: "실시간 생성과 여러 이미지·영상 모델을 한 화면에",
      features: ["캔버스에 그리면서 실시간으로 이미지 생성", "FLUX 등 여러 모델을 한 곳에서 비교", "업스케일·로고·짧은 영상 생성"],
      free: "무료 플랜은 하루 100 컴퓨트 유닛, 카드 등록 없이 시작합니다(2026-12 요금 페이지 기준). 상업용 라이선스는 유료입니다.",
      tags: ["이미지", "실시간", "업스케일", "FLUX", "크레아"]
    },
    {
      id: "midjourney", name: "Midjourney", maker: "Midjourney", cat: "image", price: "paid", ko: "partial",
      officialUrl: "https://www.midjourney.com",
      affiliateUrl: "",
      featured: false,
      tagline: "완성도 높은 이미지, 다만 무료 플랜은 없습니다",
      features: ["사진 같은 질감·조명 표현", "이미지 편집과 짧은 영상 생성", "스타일 참조·개인화"],
      free: "무료 플랜이 없습니다. 유료 구독 전용이며, 앱(niji)에서만 제한적인 체험을 제공합니다.",
      tags: ["이미지", "고품질", "미드저니", "유료"]
    },
    {
      id: "runway", name: "Runway", maker: "Runway", cat: "video", price: "freemium", ko: "partial",
      officialUrl: "https://runwayml.com",
      affiliateUrl: "",
      featured: false,
      tagline: "텍스트·이미지로 영상을 만드는 툴의 대표주자",
      features: ["텍스트·이미지에서 영상 생성", "영상 편집·업스케일·배경 제거", "광고·뮤직비디오 스타일 연출"],
      free: "무료 플랜은 1회성 크레딧(125)과 일부 모델만 제공하며 결과물에 워터마크가 붙습니다.",
      tags: ["영상", "비디오", "편집", "런웨이"]
    },
    {
      id: "kling", name: "Kling AI", maker: "Kuaishou", cat: "video", price: "freemium", ko: "partial",
      officialUrl: "https://klingai.com",
      affiliateUrl: "",
      featured: false,
      tagline: "짧은 영상 생성 품질이 좋아 릴스 소스로 많이 쓰입니다",
      features: ["텍스트·이미지로 5~10초 영상", "자연스러운 인물 움직임과 카메라 무브", "립싱크·모션 제어"],
      free: "무료 Basic 플랜은 매일 크레딧을 주고 720p·워터마크·비상업용입니다. 1080p와 워터마크 제거는 유료입니다.",
      tags: ["영상", "숏폼", "릴스", "클링", "립싱크"]
    },
    {
      id: "suno", name: "Suno", maker: "Suno", cat: "video", price: "freemium", ko: "partial",
      officialUrl: "https://suno.com",
      affiliateUrl: "",
      featured: false,
      tagline: "가사까지 붙은 노래를 몇 분 만에 뽑는 AI 작곡",
      features: ["주제·장르만 주면 보컬 곡 생성", "가사를 직접 쓰거나 AI에 맡기기", "스타일·보컬 바꿔 다시 만들기"],
      free: "무료 플랜은 하루 50 크레딧과 기본 모델을 제공합니다. 다운로드와 상업적 사용은 유료 플랜부터입니다.",
      tags: ["음악", "작곡", "노래", "BGM", "수노"]
    },
    {
      id: "elevenlabs", name: "ElevenLabs", maker: "ElevenLabs", cat: "video", price: "freemium", ko: "partial",
      officialUrl: "https://elevenlabs.io",
      affiliateUrl: "",
      featured: true,
      tagline: "자연스러운 한국어 음성 합성과 영상 더빙",
      features: ["텍스트를 자연스러운 음성으로 변환(TTS)", "영상 더빙과 음성 복제", "효과음·음악 생성"],
      free: "무료 플랜은 월 10,000 크레딧입니다. 무료 결과물은 상업적 사용이 안 되고 출처 표기가 필요합니다.",
      tags: ["음성", "TTS", "더빙", "나레이션", "일레븐랩스"]
    },
    {
      id: "cursor", name: "Cursor", maker: "Cursor", cat: "code", price: "freemium", ko: "full",
      officialUrl: "https://cursor.com",
      affiliateUrl: "",
      featured: false,
      tagline: "코드를 읽고 고쳐 주는 AI 에디터",
      features: ["프로젝트 전체를 읽고 코드 생성·수정", "에이전트가 여러 파일을 한 번에 고침", "VS Code 기반이라 기존 확장 프로그램 사용"],
      free: "무료 플랜에서 채팅·에이전트 요청을 제한적으로 사용할 수 있고, 유료 플랜은 사용량이 늘어납니다.",
      tags: ["코딩", "에디터", "IDE", "커서", "개발"]
    },
    {
      id: "copilot", name: "GitHub Copilot", maker: "GitHub", cat: "code", price: "freemium", ko: "full",
      officialUrl: "https://github.com/features/copilot",
      affiliateUrl: "",
      featured: false,
      tagline: "GitHub 계정만 있으면 바로 쓰는 코드 자동완성",
      features: ["에디터에서 다음 줄 자동완성", "코드 설명·테스트·리팩터링 채팅", "GitHub 안에서 이슈·PR 작업 보조"],
      free: "Copilot Free는 월 2,000회 코드 완성과 제한된 채팅·에이전트 사용을 제공합니다(GitHub 안내 기준).",
      tags: ["코딩", "자동완성", "깃허브", "개발", "무료"]
    },
    {
      id: "n8n", name: "n8n", maker: "n8n", cat: "code", price: "free", ko: "partial",
      officialUrl: "https://n8n.io",
      affiliateUrl: "",
      featured: false,
      tagline: "내 서버에 설치해 쓰는 자동화 엔진, 커뮤니티판은 무료",
      features: ["수백 개 앱을 노드로 연결해 워크플로 구성", "AI 에이전트·MCP 노드 내장", "셀프호스팅이면 실행 횟수 제한 없음(서버 비용은 별도)"],
      free: "Community Edition은 무료로 셀프호스팅합니다. n8n Cloud는 유료(Starter 월 20€부터)입니다.",
      tags: ["자동화", "워크플로", "노코드", "API", "엔에잇엔"]
    }
  ];

  /* -----------------------------------------------------
     1-B. 외부 설정 덮어쓰기
     index.html의 <script>나 배포 환경에서 window.AI_TOOL_FINDER_CONFIG로
     URL만 바꿔 넣을 수 있습니다. (코드를 고치지 않아도 됨)
     ----------------------------------------------------- */
  (function applyExternalConfig() {
    var ext = window.AI_TOOL_FINDER_CONFIG;
    if (!ext) return;
    ["promptPackUrl", "channelUrl", "channelLabel"].forEach(function (k) {
      if (typeof ext[k] === "string" && ext[k]) CONFIG[k] = ext[k];
    });
    if (ext.affiliate && typeof ext.affiliate === "object") CONFIG.affiliate = ext.affiliate;
  })();

  // 툴별 제휴 링크가 설정돼 있으면 데이터에 반영
  TOOLS.forEach(function (t) {
    if (CONFIG.affiliate && CONFIG.affiliate[t.id]) t.affiliateUrl = CONFIG.affiliate[t.id];
  });

  /* -----------------------------------------------------
     2. 상태
     ----------------------------------------------------- */
  var state = { cat: "all", price: "all", q: "", picked: [] };
  var MAX_PICK = 3;

  var $ = function (id) { return document.getElementById(id); };
  var grid = $("toolGrid");
  var emptyState = $("emptyState");
  var resultCount = $("resultCount");

  function badgePrice(p) {
    return '<span class="badge ' + PRICE[p].cls + '">' + PRICE[p].label + "</span>";
  }
  function badgeCat(c) {
    return '<span class="badge badge-cat">' + CATS[c].label + "</span>";
  }
  function badgeKo(k) {
    return '<span class="badge badge-ko ' + KO[k].cls + '">' + KO[k].label + "</span>";
  }

  /* 제휴 링크가 있으면 그 링크를, 없으면 공식 사이트를 쓴다.
     링크가 제휴 링크일 때는 문구만 '바로가기'로 바꾸고 rel에 sponsored를 붙인다. */
  function toolLink(t) {
    var aff = t.affiliateUrl || "";
    return { href: aff || t.officialUrl, isAffiliate: !!aff };
  }
  function linkRel(l) {
    return l.isAffiliate ? "sponsored noopener noreferrer" : "noopener noreferrer";
  }

  /* -----------------------------------------------------
     3. 검색 · 필터
     ----------------------------------------------------- */
  function haystack(t) {
    return [t.name, t.maker, t.tagline, t.free, CATS[t.cat].label, PRICE[t.price].label]
      .concat(t.features, t.tags).join(" ").toLowerCase();
  }
  TOOLS.forEach(function (t) { t._hay = haystack(t); });

  function matches(t) {
    if (state.cat !== "all" && t.cat !== state.cat) return false;
    if (state.price !== "all" && t.price !== state.price) return false;
    if (state.q) {
      var words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      for (var i = 0; i < words.length; i++) {
        if (t._hay.indexOf(words[i]) === -1) return false;
      }
    }
    return true;
  }

  function renderTools() {
    var list = TOOLS.filter(matches);
    grid.innerHTML = list.map(cardHTML).join("");
    emptyState.hidden = list.length > 0;
    resultCount.textContent = list.length + "개 툴";
    // 선택 상태 반영
    state.picked.forEach(function (id) {
      var btn = grid.querySelector('.compare-toggle[data-id="' + id + '"]');
      if (btn) { btn.classList.add("is-on"); btn.setAttribute("aria-pressed", "true"); }
      var card = grid.querySelector('.tool[data-id="' + id + '"]');
      if (card) card.classList.add("is-selected");
    });
  }

  function cardHTML(t) {
    var on = state.picked.indexOf(t.id) !== -1;
    var link = toolLink(t);
    return '' +
      '<article class="tool' + (on ? " is-selected" : "") + (t.featured ? " is-featured" : "") + '" data-id="' + t.id + '">' +
        '<div class="tool-top">' +
          '<span class="tool-avatar cat-' + t.cat + '" aria-hidden="true">' + t.name.charAt(0) + "</span>" +
          '<div class="tool-title-wrap"><h3 class="tool-name">' + t.name + '</h3><p class="tool-maker">' + t.maker + "</p></div>" +
          (t.featured ? '<span class="tool-pick"><span class="pick-star" aria-hidden="true">✦</span>에디터 추천</span>' : "") +
        "</div>" +
        '<div class="tool-badges">' + badgePrice(t.price) + badgeKo(t.ko) + badgeCat(t.cat) + "</div>" +
        '<p class="tool-tagline">' + t.tagline + "</p>" +
        '<ul class="tool-features">' + t.features.map(function (f) { return "<li>" + f + "</li>"; }).join("") + "</ul>" +
        '<p class="tool-free"><span class="free-tag">무료 범위</span>' + t.free + "</p>" +
        '<div class="tool-foot">' +
          '<a class="tool-link" href="' + link.href + '" target="_blank" rel="' + linkRel(link) + '">' +
            (link.isAffiliate ? "바로가기" : "공식 사이트") + ' <span aria-hidden="true">↗</span></a>' +
          '<button type="button" class="compare-toggle' + (on ? " is-on" : "") + '" data-id="' + t.id + '" ' +
            'aria-pressed="' + on + '" aria-label="' + t.name + ' 비교에 추가">' +
            '<span class="tick" aria-hidden="true">✓</span>비교</button>' +
        "</div>" +
      "</article>";
  }

  /* -----------------------------------------------------
     4. 비교
     ----------------------------------------------------- */
  var compareBar = $("compareBar");
  var comparePicks = $("comparePicks");
  var compareOpen = $("compareOpen");

  function toolById(id) {
    for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].id === id) return TOOLS[i];
    return null;
  }

  function setPicked(id, on) {
    var i = state.picked.indexOf(id);
    if (on) {
      if (i !== -1) return;
      if (state.picked.length >= MAX_PICK) {
        toast("비교는 최대 " + MAX_PICK + "개까지 선택할 수 있어요");
        return;
      }
      state.picked.push(id);
    } else if (i !== -1) {
      state.picked.splice(i, 1);
    }
    syncCompareUI();
  }

  function syncCompareUI() {
    // 카드 상태
    grid.querySelectorAll(".compare-toggle").forEach(function (btn) {
      var on = state.picked.indexOf(btn.dataset.id) !== -1;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-pressed", String(on));
      var card = btn.closest(".tool");
      if (card) card.classList.toggle("is-selected", on);
    });
    // 비교 바
    compareBar.hidden = state.picked.length === 0;
    document.body.classList.toggle("has-compare", state.picked.length > 0);
    compareOpen.disabled = state.picked.length < 2;
    compareOpen.textContent = state.picked.length < 2
      ? "비교하기 (" + state.picked.length + "/2)"
      : "비교하기 (" + state.picked.length + ")";
    comparePicks.innerHTML = state.picked.length
      ? state.picked.map(function (id) {
          var t = toolById(id);
          return '<span class="pick">' + t.name +
            '<button type="button" data-remove="' + id + '" aria-label="' + t.name + ' 비교에서 빼기">✕</button></span>';
        }).join("") +
        (state.picked.length === 1 ? '<span class="pick-hint">한 개 더 고르면 비교표가 열립니다</span>' : "")
      : "";
  }

  /* -----------------------------------------------------
     5. 비교 모달
     ----------------------------------------------------- */
  var modal = $("compareModal");
  var modalBody = $("compareTableWrap");
  var lastFocus = null;

  function openCompare() {
    var picks = state.picked.map(toolById).filter(Boolean);
    if (picks.length < 2) { toast("툴을 2개 이상 선택해 주세요"); return; }
    var rows = [
      ["목적", function (t) { return CATS[t.cat].label; }],
      ["요금제", function (t) { return badgePrice(t.price); }],
      ["한국어", function (t) { return badgeKo(t.ko); }],
      ["무료로 할 수 있는 것", function (t) { return t.free; }],
      ["주요 기능", function (t) {
        return '<ul class="tool-features">' + t.features.map(function (f) { return "<li>" + f + "</li>"; }).join("") + "</ul>";
      }],
      ["사이트", function (t) {
        var l = toolLink(t);
        return '<a href="' + l.href + '" target="_blank" rel="' + linkRel(l) + '">' +
          l.href.replace(/^https?:\/\//, "").replace(/\/$/, "") + " ↗</a>";
      }]
    ];
    var html = '<table class="cmp-table"><thead><tr><th scope="col">항목</th>';
    picks.forEach(function (t) { html += '<th scope="col">' + t.name + "</th>"; });
    html += "</tr></thead><tbody>";
    rows.forEach(function (row) {
      html += '<tr><th scope="row">' + row[0] + "</th>";
      picks.forEach(function (t) { html += "<td>" + row[1](t) + "</td>"; });
      html += "</tr>";
    });
    html += "</tbody></table>";
    modalBody.innerHTML = html;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $("modalClose").focus();
  }

  function closeCompare() {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* -----------------------------------------------------
     6. 토스트
     ----------------------------------------------------- */
  var toastEl = $("toast");
  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    requestAnimationFrame(function () { toastEl.classList.add("is-visible"); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
      setTimeout(function () { toastEl.hidden = true; }, 200);
    }, 2200);
  }

  /* -----------------------------------------------------
     6-B. 오픈 예정 안내 모달 (프롬프트 팩 · 소식 채널 공용)
     ----------------------------------------------------- */
  var soonModal = $("soonModal");
  var soonLastFocus = null;

  function openSoon(title, body, link, linkLabel) {
    $("soonTitle").textContent = title;
    $("soonBody").textContent = body;
    var a = $("soonLink");
    if (link) {
      a.href = link;
      a.textContent = linkLabel || "바로 가기";
      a.hidden = false;
    } else {
      a.hidden = true;
      a.removeAttribute("href");
      a.textContent = "";
    }
    soonLastFocus = document.activeElement;
    soonModal.hidden = false;
    document.body.style.overflow = "hidden";
    $("soonClose").focus();
  }

  function closeSoon() {
    soonModal.hidden = true;
    document.body.style.overflow = "";
    if (soonLastFocus && soonLastFocus.focus) soonLastFocus.focus();
  }

  /* -----------------------------------------------------
     7. 프롬프트 생성기
     ----------------------------------------------------- */
  var TONE_KO = {
    friendly: "친근하고 편안한 말투(~해요 체). 어려운 용어는 풀어서 설명하고, 이모지는 꼭 필요할 때만 씁니다.",
    pro: "전문적이고 간결한 문체. 근거와 수치를 앞세우고 감탄사·과장 표현은 쓰지 않습니다.",
    impact: "짧고 강한 문장으로 핵심을 먼저. 군더더기와 반복을 지우고 한 문장에 한 메시지만 담습니다.",
    detail: "단계별로 자세히. 배경과 이유를 함께 설명하고, 필요하면 표와 목록을 씁니다."
  };
  var TONE_EN = {
    friendly: "warm, conversational and easy to read; explain jargon in plain words; use emoji only when necessary.",
    pro: "professional and concise; lead with evidence and numbers; no exclamation marks or hype.",
    impact: "short, punchy sentences; put the point first; cut filler and repetition; one message per sentence.",
    detail: "thorough and step by step; explain the background and the why; use tables and lists when helpful."
  };
  var STYLE_IMG = {
    friendly: "warm and soft pastel palette, natural window light, gentle cozy mood",
    pro: "clean minimal composition, neutral palette, soft studio lighting, plenty of negative space",
    impact: "high contrast, bold saturated colors, dynamic low-angle composition",
    detail: "photorealistic detail, 85mm lens, shallow depth of field, editorial magazine quality"
  };

  var PURPOSES = {
    blog: {
      label: "블로그·SNS 글",
      placeholder: "예) 초보가 집에서 쉽게 만드는 김치볶음밥, 30대 직장인 아침 루틴",
      samples: ["초보가 집에서 만드는 김치볶음밥", "30대 직장인 아침 루틴", "안산 당일치기 코스"],
      build: buildBlog
    },
    reel: {
      label: "릴스·쇼츠 대본",
      placeholder: "예) 10초 만에 방 정리하는 법, 휴대폰으로 사진 잘 찍는 3가지",
      samples: ["10초 만에 방 정리하는 법", "휴대폰으로 사진 잘 찍는 3가지", "월 5만 원 아껴주는 습관"],
      build: buildReel
    },
    image: {
      label: "AI 이미지",
      placeholder: "예) 비 오는 밤 골목의 작은 카페, 아침 햇살이 드는 책상",
      samples: ["비 오는 밤 골목의 작은 카페", "아침 햇살이 드는 공부 책상", "가을 산책하는 강아지"],
      build: buildImage
    },
    work: {
      label: "업무 요약·이메일",
      placeholder: "예) 거래처 미팅 메모를 요약하고 일정 확정 메일 초안을 써줘",
      samples: ["회의 메모 요약 + 일정 확정 메일", "납기 지연 사과 메일", "주간 업무 보고 정리"],
      build: buildWork
    },
    code: {
      label: "코딩·디버깅",
      placeholder: "예) 파이썬에서 리스트를 돌다 IndexError가 나요. 코드: ...",
      samples: ["자바스크립트 비동기 에러 원인 찾기", "엑셀 VBA 반복문이 너무 느릴 때", "파이썬 크롤링 403 오류"],
      build: buildCode
    }
  };

  function extraBlockKo(extra) {
    return extra ? "- 추가 조건: " + extra + "\n" : "";
  }
  function extraBlockEn(extra) {
    return extra ? "- Extra requirements: " + extra + "\n" : "";
  }

  /* ---- 블로그 ---- */
  function buildBlog(c) {
    var ko = c.lang === "ko";
    if (ko) {
      return "# 역할\n" +
        "당신은 10년 차 콘텐츠 마케터이자 네이버 블로그·SNS 에디터입니다. 검색에서 발견되면서도 사람이 끝까지 읽는 글을 씁니다.\n\n" +
        "# 작업\n아래 주제로 블로그 글 한 편을 완성해 주세요.\n\n" +
        "# 맥락\n" +
        "- 주제: " + c.topic + "\n" +
        "- 독자: 이 주제에 관심은 있지만 잘 모르는 30~50대\n" +
        "- 목적: 검색 유입 + 저장·공유\n" +
        "- 톤: " + c.toneText + "\n" + extraBlockKo(c.extra) + "\n" +
        "# 조건\n" +
        "- 첫 문장에 핵심 키워드를 자연스럽게 넣고, 도입 3문장 안에 독자가 얻을 것을 제시\n" +
        "- 소제목 3~4개, 각 소제목 아래 2~4문단\n" +
        "- 구체적인 예시나 경험담 2개 이상, 표나 목록 1개 이상\n" +
        "- 확인되지 않은 수치·순위·효과는 쓰지 말고 필요하면 '확인 필요'로 표시\n" +
        "- 과장, 광고 문구, 'AI가 쓴 것 같은' 상투적 도입부 금지\n" +
        "- 마지막에 독자가 바로 해볼 수 있는 행동 1가지\n\n" +
        "# 출력 형식\n" +
        "1. 제목 후보 3개 (검색 키워드 포함, 각 30자 이내)\n" +
        "2. 메타 설명 1줄 (80자 이내)\n" +
        "3. 본문 (소제목 포함)\n" +
        "4. 마무리 문장 2줄\n" +
        "5. 해시태그 10개\n" +
        "6. 사실 확인이 필요한 부분 목록\n";
    }
    return "# Role\n" +
      "You are a content marketer with 10 years of experience and an editor for blogs and social media. You write posts that get found in search and are read to the end.\n\n" +
      "# Task\nWrite one complete blog post on the topic below.\n\n" +
      "# Context\n" +
      "- Topic: " + c.topic + "\n" +
      "- Audience: people interested in the topic but new to it\n" +
      "- Goal: search traffic plus saves and shares\n" +
      "- Tone: " + c.toneText + "\n" + extraBlockEn(c.extra) + "\n" +
      "# Constraints\n" +
      "- Put the main keyword in the first sentence naturally and state the benefit within the first three sentences\n" +
      "- 3-4 subheadings, 2-4 paragraphs under each\n" +
      "- At least two concrete examples or personal anecdotes, and at least one table or list\n" +
      "- Do not invent statistics, rankings, or results; mark anything unverified as [needs verification]\n" +
      "- No hype, no ad copy, no generic AI-sounding opening\n" +
      "- End with one action the reader can take right away\n\n" +
      "# Output format\n" +
      "1. Three headline options (with the keyword, max 60 characters each)\n" +
      "2. One meta description line (max 155 characters)\n" +
      "3. The full post with subheadings\n" +
      "4. Two closing sentences\n" +
      "5. Ten hashtags\n" +
      "6. A list of claims that need fact-checking\n";
  }

  /* ---- 릴스 ---- */
  function buildReel(c) {
    var ko = c.lang === "ko";
    if (ko) {
      return "# 역할\n" +
        "당신은 3초 안에 스크롤을 멈추게 하는 숏폼(인스타그램 릴스·유튜브 쇼츠) 대본 작가입니다.\n\n" +
        "# 작업\n아래 주제로 30~45초 분량 숏폼 대본을 만들어 주세요.\n\n" +
        "# 맥락\n" +
        "- 주제: " + c.topic + "\n" +
        "- 채널: 인스타그램 릴스 / 유튜브 쇼츠 (세로 9:16)\n" +
        "- 시청자: 배경지식 없이 스크롤하다 멈춘 사람\n" +
        "- 톤: " + c.toneText + "\n" + extraBlockKo(c.extra) + "\n" +
        "# 조건\n" +
        "- 첫 3초 훅은 결론·반전·질문 중 하나로, 소리 없이 자막만 봐도 이해되게\n" +
        "- 본문은 4~6개 씬, 한 씬 5~8초\n" +
        "- 내레이션(말하는 문장)과 자막(화면에 띄우는 글자)을 구분해서 작성\n" +
        "- 한 씬에 정보는 하나만, 구체적인 숫자나 사례 1개 이상\n" +
        "- 마지막 3초에 저장·팔로우를 부르는 한 문장\n" +
        "- 폰 하나로 찍을 수 있는 연출로 (장비 최소)\n\n" +
        "# 출력 형식\n" +
        "1. 훅 후보 3개 (각 12자 이내)\n" +
        "2. 씬 표: 씬 번호 | 길이 | 화면(무엇을 보여줄지) | 내레이션 | 자막\n" +
        "3. 촬영 팁 3가지\n" +
        "4. 캡션 2줄 + 해시태그 8개\n" +
        "5. 썸네일 문구 후보 3개\n";
    }
    return "# Role\n" +
      "You are a short-form scriptwriter who stops the scroll within three seconds (Instagram Reels, YouTube Shorts).\n\n" +
      "# Task\nWrite a 30-45 second short-form script on the topic below.\n\n" +
      "# Context\n" +
      "- Topic: " + c.topic + "\n" +
      "- Channel: Instagram Reels / YouTube Shorts (vertical 9:16)\n" +
      "- Viewer: someone scrolling with no background knowledge\n" +
      "- Tone: " + c.toneText + "\n" + extraBlockEn(c.extra) + "\n" +
      "# Constraints\n" +
      "- The first 3 seconds open with a conclusion, a twist, or a question, and must work with captions alone on mute\n" +
      "- 4-6 scenes, 5-8 seconds each\n" +
      "- Separate narration (spoken) from on-screen captions\n" +
      "- One idea per scene, with at least one concrete number or example\n" +
      "- The last 3 seconds ask for a save or follow in one sentence\n" +
      "- Filmable with a single phone, minimal gear\n\n" +
      "# Output format\n" +
      "1. Three hook options (max 25 characters each)\n" +
      "2. Scene table: scene | length | what we see | narration | caption\n" +
      "3. Three shooting tips\n" +
      "4. Two-line caption + eight hashtags\n" +
      "5. Three thumbnail text options\n";
  }

  /* ---- 이미지 ---- */
  function buildImage(c) {
    var ko = c.lang === "ko";
    var style = STYLE_IMG[c.tone] || STYLE_IMG.friendly;
    if (ko) {
      return "# 역할\n" +
        "당신은 Midjourney·FLUX·Krea·Ideogram에 맞춰 프롬프트를 설계하는 이미지 프롬프트 엔지니어입니다.\n\n" +
        "# 작업\n아래 내용을 이미지로 만들기 위한 영어 프롬프트를 작성해 주세요.\n\n" +
        "# 맥락\n" +
        "- 만들고 싶은 장면: " + c.topic + "\n" +
        "- 원하는 스타일: " + style + "\n" +
        "- 용도: 블로그·SNS 썸네일, 카드뉴스 배경\n" + extraBlockKo(c.extra) + "\n" +
        "# 조건\n" +
        "- 영어 프롬프트는 한 줄로, 콤마로 구분: 피사체 → 구도 → 조명 → 색감 → 질감 → 스타일 → 렌즈/카메라 → 품질 태그\n" +
        "- 글자가 필요하면 짧은 영어 단어로만 쓰고, 글자 왜곡을 줄이는 표현을 덧붙임\n" +
        "- 실존 인물, 브랜드 로고, 저작권 캐릭터는 넣지 않음\n" +
        "- 썸네일 글자를 얹기 좋게 여백(negative space)을 남김\n\n" +
        "# 출력 형식\n" +
        "1. 메인 영어 프롬프트 (그대로 복사해서 쓰는 한 줄)\n" +
        "2. 스타일 변형 3개 (같은 피사체, 다른 조명·색감·구도)\n" +
        "3. Negative prompt (영어)\n" +
        "4. 비율·모델별 팁 (Midjourney는 --ar, FLUX·Krea는 자연어 문장 권장)\n" +
        "5. 한국어 해설: 각 요소가 어떤 효과를 내는지\n";
    }
    return "# Role\n" +
      "You are an image prompt engineer for Midjourney, FLUX, Krea and Ideogram.\n\n" +
      "# Task\nWrite an English image prompt for the scene below.\n\n" +
      "# Context\n" +
      "- Scene: " + c.topic + "\n" +
      "- Preferred style: " + style + "\n" +
      "- Use: blog and social thumbnail, card news background\n" + extraBlockEn(c.extra) + "\n" +
      "# Constraints\n" +
      "- One-line prompt, comma separated: subject → composition → lighting → color → texture → style → lens/camera → quality tags\n" +
      "- If text is needed, keep it to one short word and add wording that reduces text distortion\n" +
      "- No real people, brand logos, or copyrighted characters\n" +
      "- Leave negative space so a thumbnail headline can sit on top\n\n" +
      "# Output format\n" +
      "1. Main English prompt (one line, ready to paste)\n" +
      "2. Three style variations (same subject, different light, color, framing)\n" +
      "3. Negative prompt\n" +
      "4. Aspect ratio and per-model tips (Midjourney --ar, natural sentences for FLUX/Krea)\n" +
      "5. A short explanation of what each element does\n";
  }

  /* ---- 업무 ---- */
  function buildWork(c) {
    var ko = c.lang === "ko";
    if (ko) {
      return "# 역할\n" +
        "당신은 임원을 보좌하는 10년 차 비서입니다. 긴 내용을 3줄로 줄이고, 바로 보낼 수 있는 메일을 씁니다.\n\n" +
        "# 작업\n아래 내용을 요약하고, 필요한 이메일 초안을 작성해 주세요.\n\n" +
        "# 맥락\n" +
        "- 원문/상황: " + c.topic + "\n" +
        "- 받는 사람: 문맥에 맞는 업무 관계자(상사·거래처·협력사 중)\n" +
        "- 톤: " + c.toneText + "\n" + extraBlockKo(c.extra) + "\n" +
        "# 조건\n" +
        "- 사실과 의견을 구분하고, 원문에 없는 내용은 추측해서 쓰지 않음\n" +
        "- 이미 정해진 일과 결정이 필요한 일을 나눠 표로 정리\n" +
        "- 이메일은 제목 + (인사 · 용건 · 요청 · 마무리) + 서명 자리\n" +
        "- 상대가 한 번에 답할 수 있도록 질문은 번호로\n" +
        "- 금액·책임 소재·일정 확정처럼 민감한 부분은 단정하지 말고 '확인 필요'로 표시\n\n" +
        "# 출력 형식\n" +
        "1. 3줄 요약\n" +
        "2. 핵심 표: 항목 | 내용 | 담당 | 기한 | 상태\n" +
        "3. 이메일 초안 (제목 / 본문 / 서명)\n" +
        "4. 회신받아야 할 질문 목록\n" +
        "5. 빠뜨리면 위험한 체크포인트\n";
    }
    return "# Role\n" +
      "You are an executive assistant with 10 years of experience. You compress long material into three lines and draft emails that can be sent as-is.\n\n" +
      "# Task\nSummarize the material below and draft the email it calls for.\n\n" +
      "# Context\n" +
      "- Material/situation: " + c.topic + "\n" +
      "- Recipient: the relevant business contact (manager, client, or partner, whichever fits)\n" +
      "- Tone: " + c.toneText + "\n" + extraBlockEn(c.extra) + "\n" +
      "# Constraints\n" +
      "- Separate facts from opinions; never invent details that are not in the material\n" +
      "- Split what is settled from what needs a decision, in a table\n" +
      "- Email: subject + (greeting, purpose, request, closing) + signature line\n" +
      "- Number the questions so the recipient can answer in one pass\n" +
      "- Do not assert amounts, blame, or fixed dates; mark them [confirm]\n\n" +
      "# Output format\n" +
      "1. Three-line summary\n" +
      "2. Key table: item | detail | owner | due | status\n" +
      "3. Email draft (subject / body / signature)\n" +
      "4. Questions that need a reply\n" +
      "5. Checkpoints that are risky to miss\n";
  }

  /* ---- 코딩 ---- */
  function buildCode(c) {
    var ko = c.lang === "ko";
    if (ko) {
      return "# 역할\n" +
        "당신은 15년 차 시니어 소프트웨어 엔지니어입니다. 추측으로 고치지 않고 '재현 → 원인 → 최소 수정 → 검증' 순서로 답합니다.\n\n" +
        "# 작업\n아래 문제를 해결해 주세요.\n\n" +
        "# 맥락\n" +
        "- 상황/에러/코드: " + c.topic + "\n" +
        "- 환경: 언어·프레임워크·버전을 함께 적으면 더 정확합니다\n" +
        "- 톤: " + c.toneText + "\n" + extraBlockKo(c.extra) + "\n" +
        "# 조건\n" +
        "- 먼저 문제를 한 문장으로 정의\n" +
        "- 원인 후보는 가능성 높은 순서로 3개까지, 각각 1줄 근거\n" +
        "- 코드는 실행 가능한 최소 단위로, 바뀐 부분만 표시\n" +
        "- 존재를 확신할 수 없는 함수·API는 '버전 확인 필요'로 표시하고 지어내지 않음\n" +
        "- 보안·성능 문제가 보이면 따로 경고\n\n" +
        "# 출력 형식\n" +
        "1. 문제 정의\n" +
        "2. 원인 후보 (가능성 순)\n" +
        "3. 수정 코드 (diff 또는 전체 코드)\n" +
        "4. 테스트·확인 방법과 예상 결과\n" +
        "5. 남은 엣지 케이스와 다음에 볼 것\n";
    }
    return "# Role\n" +
      "You are a senior software engineer with 15 years of experience. You never guess-fix; you answer in the order reproduce → cause → minimal fix → verify.\n\n" +
      "# Task\nSolve the problem below.\n\n" +
      "# Context\n" +
      "- Situation/error/code: " + c.topic + "\n" +
      "- Environment: include language, framework and version for accuracy\n" +
      "- Tone: " + c.toneText + "\n" + extraBlockEn(c.extra) + "\n" +
      "# Constraints\n" +
      "- Define the problem in one sentence first\n" +
      "- Up to three likely causes, most likely first, one line of evidence each\n" +
      "- Code in the smallest runnable unit; show only what changed\n" +
      "- Mark any function or API you cannot confirm as [check version]; never invent one\n" +
      "- Flag security or performance issues separately\n\n" +
      "# Output format\n" +
      "1. Problem statement\n" +
      "2. Likely causes (in order)\n" +
      "3. Fixed code (diff or full file)\n" +
      "4. How to test and expected result\n" +
      "5. Remaining edge cases and what to look at next\n";
  }

  var el = {
    form: $("promptForm"),
    topic: $("topic"),
    extra: $("extra"),
    out: $("promptOut"),
    meta: $("promptMeta"),
    charCount: $("charCount"),
    topicCount: $("topicCount"),
    samples: $("samples"),
    copyBtn: $("copyBtn"),
    copyLabel: $("copyLabel"),
    purpose: $("purposeGrid"),
    toneChips: $("toneChips"),
    langChips: $("langChips")
  };

  function radioVal(name) {
    var checked = el.form.querySelector('input[name="' + name + '"]:checked');
    return checked ? checked.value : null;
  }

  function currentPrompt() {
    var purpose = radioVal("purpose") || "blog";
    var tone = radioVal("tone") || "friendly";
    var lang = radioVal("lang") || "ko";
    var p = PURPOSES[purpose];
    var typed = el.topic.value.trim();
    var isExample = !typed;
    var topic = typed || p.samples[0];
    var text = p.build({
      topic: topic,
      extra: el.extra.value.trim(),
      tone: tone,
      lang: lang,
      toneText: (lang === "ko" ? TONE_KO : TONE_EN)[tone]
    });
    return { purpose: purpose, tone: tone, lang: lang, text: text, isExample: isExample, topic: topic };
  }

  var TONE_LABEL = { friendly: "친근함", pro: "전문적", impact: "임팩트", detail: "상세함" };

  function renderPrompt() {
    var r = currentPrompt();
    el.out.textContent = r.text;
    el.meta.textContent = PURPOSES[r.purpose].label + " · " + TONE_LABEL[r.tone] + " · " +
      (r.lang === "ko" ? "한국어" : "English") + (r.isExample ? " · 예시 주제" : "");
    el.charCount.textContent = r.text.length.toLocaleString("ko-KR") + "자 · " +
      (r.isExample ? "주제를 입력하면 바로 바뀝니다" : "그대로 복사해 붙여넣으세요");
    el.topicCount.textContent = el.topic.value.length + " / 400";
    updateFade();
  }

  // 스크롤이 필요한 만큼 길 때만 아래쪽 페이드를 보여준다
  function updateFade() {
    var fade = $("outputFade");
    if (!fade) return;
    fade.hidden = el.out.scrollHeight <= el.out.clientHeight + 4;
  }
  window.addEventListener("resize", updateFade);
  el.out.addEventListener("scroll", function () {
    var fade = $("outputFade");
    if (fade && !fade.hidden && el.out.scrollTop + el.out.clientHeight >= el.out.scrollHeight - 8) fade.hidden = true;
  });

  function renderSamples() {
    var purpose = radioVal("purpose") || "blog";
    el.samples.innerHTML = PURPOSES[purpose].samples.map(function (s) {
      return '<button type="button" class="sample" data-sample="' + s.replace(/"/g, "&quot;") + '">' + s + "</button>";
    }).join("");
    el.topic.placeholder = PURPOSES[purpose].placeholder;
  }

  /* 복사 */
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function doCopy() {
    var text = el.out.textContent;
    if (!text) return;
    var done = function (ok) {
      if (!ok) { toast("복사에 실패했어요. 프롬프트를 직접 선택해 주세요"); return; }
      el.copyBtn.classList.add("is-copied");
      el.copyLabel.textContent = "복사됨!";
      toast("프롬프트를 복사했어요. AI에 붙여넣어 보세요");
      setTimeout(function () {
        el.copyBtn.classList.remove("is-copied");
        el.copyLabel.textContent = "복사하기";
      }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    } else {
      done(fallbackCopy(text));
    }
  }

  /* -----------------------------------------------------
     8. 이벤트 연결
     ----------------------------------------------------- */
  // 목적/요금제 필터
  $("catFilters").addEventListener("click", function (e) {
    var btn = e.target.closest(".chip");
    if (!btn) return;
    state.cat = btn.dataset.cat;
    this.querySelectorAll(".chip").forEach(function (b) {
      var on = b === btn;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    renderTools();
  });
  $("priceFilters").addEventListener("click", function (e) {
    var btn = e.target.closest(".chip");
    if (!btn) return;
    state.price = btn.dataset.price;
    this.querySelectorAll(".chip").forEach(function (b) {
      var on = b === btn;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    renderTools();
  });

  // 검색
  var q = $("q");
  var qClear = $("qClear");
  q.addEventListener("input", function () {
    state.q = q.value.trim();
    qClear.hidden = !state.q;
    renderTools();
  });
  qClear.addEventListener("click", function () {
    q.value = "";
    state.q = "";
    qClear.hidden = true;
    q.focus();
    renderTools();
  });

  $("resetFilters").addEventListener("click", function () {
    state.cat = "all"; state.price = "all"; state.q = "";
    q.value = ""; qClear.hidden = true;
    document.querySelectorAll("#catFilters .chip").forEach(function (b) {
      var on = b.dataset.cat === "all";
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    document.querySelectorAll("#priceFilters .chip").forEach(function (b) {
      var on = b.dataset.price === "all";
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    renderTools();
  });

  // 카드 안 비교 버튼 (위임)
  grid.addEventListener("click", function (e) {
    var btn = e.target.closest(".compare-toggle");
    if (!btn) return;
    var id = btn.dataset.id;
    setPicked(id, state.picked.indexOf(id) === -1);
  });

  // 비교 바
  comparePicks.addEventListener("click", function (e) {
    var b = e.target.closest("[data-remove]");
    if (!b) return;
    setPicked(b.dataset.remove, false);
  });
  $("compareClear").addEventListener("click", function () {
    state.picked = [];
    syncCompareUI();
  });
  compareOpen.addEventListener("click", openCompare);
  $("modalClose").addEventListener("click", closeCompare);
  modal.addEventListener("click", function (e) {
    if (e.target.dataset.close) closeCompare();
  });

  // 프롬프트 폼
  el.form.addEventListener("input", function (e) {
    if (e.target.name === "purpose") renderSamples();
    renderPrompt();
  });
  el.form.addEventListener("change", function (e) {
    if (e.target.name === "purpose") renderSamples();
    renderPrompt();
  });
  el.samples.addEventListener("click", function (e) {
    var b = e.target.closest(".sample");
    if (!b) return;
    el.topic.value = b.dataset.sample;
    renderPrompt();
    el.topic.focus();
  });
  el.copyBtn.addEventListener("click", doCopy);
  $("resetPrompt").addEventListener("click", function () {
    el.form.reset();
    el.topic.value = "";
    el.extra.value = "";
    renderSamples();
    renderPrompt();
    el.topic.focus();
    toast("입력값을 초기화했어요");
  });

  // 프롬프트 팩 CTA — 결제 링크가 설정돼 있으면 바로 열고, 없으면 오픈 예정 안내
  $("packCta").addEventListener("click", function () {
    if (CONFIG.promptPackUrl) {
      window.open(CONFIG.promptPackUrl, "_blank", "noopener");
      return;
    }
    openSoon(
      "곧 오픈 예정이에요!",
      "실전 AI 프롬프트 50선 PDF(A4 20쪽)를 지금 다듬고 있어요. 오픈하면 이 버튼이 결제 페이지로 바로 연결되고, 소식은 인스타 @isuyeon682에서 먼저 알려드릴게요.",
      CONFIG.channelUrl, CONFIG.channelLabel
    );
  });

  // 소식 채널 CTA
  $("channelCta").addEventListener("click", function () {
    if (CONFIG.channelUrl) {
      window.open(CONFIG.channelUrl, "_blank", "noopener");
      return;
    }
    openSoon(
      "소식 채널을 준비 중이에요",
      "인스타·스레드나 뉴스레터 중 어디로 연결할지 정하고 있어요. 채널이 열리면 이 버튼에서 바로 구독할 수 있습니다.",
      CONFIG.promptPackUrl, "프롬프트 팩 보기"
    );
  });

  $("soonClose").addEventListener("click", closeSoon);
  soonModal.addEventListener("click", function (e) {
    if (e.target.dataset.closeSoon) closeSoon();
  });

  // 키보드
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!soonModal.hidden) closeSoon();
    else if (!modal.hidden) closeCompare();
  });

  /* -----------------------------------------------------
     9. 초기화
     ----------------------------------------------------- */
  function initStats() {
    $("statTotal").textContent = String(TOOLS.length);
    $("statFree").textContent = String(TOOLS.filter(function (t) { return t.price === "free"; }).length);
    $("statCat").textContent = String(Object.keys(CATS).length);
  }

  // 소식 채널이 설정돼 있으면 버튼 문구를 채널에 맞추고, 새 창으로 열린다는 걸 알린다
  (function applyChannelCta() {
    var btn = $("channelCta");
    if (!btn || !CONFIG.channelUrl) return;
    btn.removeAttribute("aria-haspopup");
    btn.textContent = CONFIG.channelLabel;
    var arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = " →";
    btn.appendChild(arrow);
  })();

  initStats();
  renderTools();
  renderSamples();
  renderPrompt();
  syncCompareUI();
})();
