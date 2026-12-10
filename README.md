# AI 툴 파인더

무료로 쓸 수 있는 AI 툴 17개를 목적별·요금제별로 비교하고, 목적에 맞는 프롬프트를 즉석에서 만들어 복사하는 정적 웹사이트입니다.
빌드 도구 없이 `index.html`을 열면 그대로 동작합니다.

- 주소(예정): https://tohui8.github.io/ai-tool-finder/
- 요금제 정보 기준일: **2026-12-06** (Gamma는 2026-12-10 Gamma 도움말에서 재확인). 무료 범위·가격은 자주 바뀌므로 공식 사이트 확인 안내를 함께 표시합니다.

## 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 화면 구조, SEO·Open Graph 메타, JSON-LD |
| `styles.css` | 디자인(모바일 390px / 데스크톱 1280px 대응) |
| `app.js` | 설정(CONFIG), 툴 데이터, 검색·필터, 비교표, 프롬프트 생성, 배너 동작 |
| `og-image.png` | 카카오톡·SNS 공유 썸네일 (1200×630) |

## 기능

1. **툴 비교** — 목적(4종)·요금제(3종) 필터, 이름·용도 실시간 검색, 비교 최대 3개 선택 시 나란히 비교표
2. **프롬프트 생성기** — 목적 5종(블로그·릴스·이미지·업무·코딩) × 톤 4종 × 출력 언어 2종으로 역할·맥락·조건·출력 형식이 담긴 프롬프트 생성, 원클릭 복사
3. **수익화 동선** — 프롬프트 생성기 아래 유료 프롬프트 팩 배너, 카드별 `에디터 추천` 뱃지, 제휴 링크 자동 전환, 푸터 위 소식 구독 안내
4. **접근성** — 키보드 조작, `aria-pressed`/`aria-live`, 모달 ESC·배경 클릭 닫기, `prefers-reduced-motion` 대응

## 설정 (여기만 고치면 됩니다)

`app.js` 맨 위 `CONFIG` 한 곳에서 결제·채널 주소를 바꿉니다. 코드를 고치지 않고
`index.html`의 `<script src="app.js">` **앞에** 아래 스크립트를 넣어 덮어쓸 수도 있습니다.

```html
<script>
  window.AI_TOOL_FINDER_CONFIG = {
    promptPackUrl: "https://litt.ly/...",      // 프롬프트 팩 결제 페이지
    channelUrl: "https://www.instagram.com/...", // 소식 채널(뉴스레터·인스타·스레드)
    channelLabel: "인스타에서 받기",
    affiliate: {                                // 툴 id별 제휴(파트너스) 링크
      gamma: "https://try.gamma.app/...",        // Gamma (첫해 매출 25%)
      krea: "https://...",
      elevenlabs: "https://..."
    }
  };
</script>
```

| 값 | 비어 있을 때 동작 |
| --- | --- |
| `promptPackUrl` | `자세히 보기` → "곧 오픈 예정이에요!" 안내 모달 |
| `channelUrl` | `소식 받아보기` → "소식 채널을 준비 중이에요" 안내 모달 |
| `affiliate` | 카드 버튼이 `officialUrl`(공식 사이트)로 연결 |

제휴 링크가 들어간 카드는 버튼 문구가 **바로가기**로 바뀌고 `rel="sponsored"`가 붙습니다.
(푸터에 제휴 링크 고지 문구가 있습니다.) 2026-12-10 현재 연결된 제휴 링크는 **Gamma** 하나입니다.

## 툴 목록 수정 방법

`app.js`의 `TOOLS` 배열만 고치면 카드·필터·비교표·상단 통계 숫자가 함께 바뀝니다.

```js
{
  id: "chatgpt",            // 고유 id (영문)
  name: "ChatGPT",
  maker: "OpenAI",
  cat: "writing",           // writing | image | video | code
  price: "freemium",        // free | freemium | paid
  ko: "full",               // full | partial
  officialUrl: "https://chatgpt.com",
  affiliateUrl: "",         // 제휴 링크(있으면 이 주소로 연결)
  featured: false,          // true면 카드에 '에디터 추천' 뱃지
  tagline: "한 줄 소개",
  features: ["특징 1", "특징 2", "특징 3"],
  free: "무료로 어디까지 쓸 수 있는지 (확인한 날짜와 함께)",
  tags: ["검색에 걸릴 키워드"]
}
```

현재 `featured: true`는 **Krea · ElevenLabs · Canva · Perplexity · Gamma** 5개입니다.

## GitHub Pages 배포

```bash
cd ai-tool-finder
git init -b main
git add .
git commit -m "무료 AI 툴 비교·프롬프트 생성기"
git remote add origin https://github.com/tohui8/ai-tool-finder.git
git push -u origin main
```

저장소 **Settings → Pages → Source: Deploy from a branch → main / (root)** 로 지정하면
1~2분 뒤 `https://tohui8.github.io/ai-tool-finder/` 에서 열립니다.

## 주의

- 요금제·무료 한도는 수시로 바뀝니다. `free` 문구를 고칠 때는 해당 서비스의 요금 페이지에서 날짜와 함께 확인하세요.
- 확인하지 못한 수치는 쓰지 않고 "확인 필요"로 남기는 것이 이 사이트의 원칙입니다.
- 프롬프트 팩 가격(4,900원)·구성 문구는 `index.html`의 `.pack-*` 영역에 있습니다.
