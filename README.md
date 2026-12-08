<div align="center">

# Digest

**매일 아침 7시, 밤사이 나온 개발 소식을 한국어로 한 장에.**

프론트엔드를 중심으로 공식 릴리스, 커뮤니티 화제, 기술블로그, GitHub 트렌딩을 모아<br>
AI가 요약하고 분류한 뒤 하루치 다이제스트로 만들어 주는 개인용 뉴스 사이트예요.

[**사이트 보기**](https://digest-five.vercel.app) &nbsp;|&nbsp; [지난 소식](https://digest-five.vercel.app/archive)

<img src="docs/desktop.png" alt="Digest 데스크톱 화면: 왼쪽에 날짜와 헤드라인, 분류 필터가 있고 오른쪽에 새로 나온 릴리스 카드와 소식 목록이 있다" width="100%">

</div>

## 왜 만들었나

프론트엔드는 새로운 게 너무 빨리 나와요. Next.js가 몇 버전이 됐는지, 요즘 사람들이 무슨 도구 얘기를 하는지 알려면 GitHub, Hacker News, GeekNews, 기술블로그를 매일 돌아다녀야 했어요. 그 순회를 자동으로 돌려서 아침에 한 번만 보면 되게 만든 게 Digest예요.

## 기능

| | |
|---|---|
| **오늘의 다이제스트** | 하루 최대 25개 소식. 릴리스는 버전 카드로 맨 위에, 나머지는 프론트엔드와 그 밖의 화제로 나눠 보여줘요 |
| **AI 한국어 요약** | 소식마다 요약 1~2문장과 "왜 중요한지" 한 줄, 분류, 중요도(1~5)를 붙여요. 하루 전체 헤드라인 3~5줄도 만들어요 |
| **분류 필터** | 프론트엔드, AI·개발도구, 백엔드·런타임, 인프라·DevOps, 기타. 분류별 개수를 막대로 보여줘요 |
| **상세 보기** | 목록에서 누르면 모달로, 주소로 바로 열면 전체 페이지로 열려요. 원문 발췌와 관련 소식이 함께 나와요 |
| **지난 소식 / 검색** | 날짜별 아카이브와 제목·요약 전체 검색 |
| **북마크** | 로그인 없이 이 브라우저에 저장 |
| **디스코드 알림** | 수집이 끝나면 헤드라인과 주요 소식을 디스코드로 보내요 |

<p align="center">
  <img src="docs/mobile.png" alt="모바일 화면: 큰 날짜, 헤드라인, 가로로 넘기는 분류 칩과 릴리스 카드" width="300">
  &nbsp;&nbsp;
  <img src="docs/detail.png" alt="상세 화면: pnpm 12.28 버전 번호가 크게 보이고 요약, 왜 중요한지, 릴리스 노트 발췌가 이어진다" width="520">
</p>

## 구조

```mermaid
flowchart LR
  subgraph Actions["GitHub Actions (매일 07:00 KST, 08:30 보충)"]
    A[수집<br>릴리스·HN·GeekNews·RSS·트렌딩] --> B[이미 본 URL 제외]
    B --> C[Gemini 요약·분류]
    C --> D[선별<br>릴리스 + 상위 25개]
  end
  D --> DB[(Supabase<br>Postgres)]
  D -->|POST /api/revalidate| V
  D -->|웹훅| DC[Discord]
  DB --> V[Next.js on Vercel]
  V --> U((나))
```

수집과 사이트를 나눠서, 사이트는 데이터베이스를 읽기만 하고 무거운 작업(크롤링, LLM 호출)은 모두 GitHub Actions에서 하루 한 번 돌아요. 그래서 Vercel 무료 플랜의 함수 실행 시간 제한을 신경 쓰지 않아도 돼요.

## 렌더링 전략

페이지마다 데이터가 바뀌는 주기가 달라서 렌더링 방식을 다르게 골랐어요. Next.js 16의 Cache Components(`'use cache'`, `cacheTag`, `cacheLife`)와 Partial Prerendering을 썼어요.

| 경로 | 방식 | 이유 |
|---|---|---|
| `/` 오늘 | **ISR**: `'use cache'` + `cacheTag('digest')` | 하루 한 번 바뀌어요. 수집이 끝나면 `revalidateTag`로 그 순간에만 다시 만들어요 |
| `/archive/[date]` | **SSG**: 최근 14일은 빌드 때, 나머지는 첫 방문 때 | 지난 날짜는 절대 안 바뀌어서 `cacheLife('max')` |
| `/item/[id]` | **SSG + 인터셉팅 라우트** | 목록에서 누르면 `@modal/(.)item/[id]`가 가로채 모달로, 새로고침하면 전체 페이지로 |
| `/search?q=` | **SSR (PPR)** | 폼은 정적 셸에 넣고, 결과만 `Suspense` 안에서 요청마다 렌더링 |
| `/bookmarks` | **CSR** | 데이터가 브라우저 localStorage에만 있어서 `useSyncExternalStore`로 읽어요 |
| 분류 필터 | 클라이언트 상태 | 이미 받은 데이터 안에서 바로 거르면 돼서 서버 왕복이 필요 없어요 |

## 고민했던 것들

**무료 LLM의 한도와 과부하**
Gemini 무료 티어는 분당 5회, 하루 20회 정도라 소식을 15개씩 묶어 한 번에 요약해요. 모델이 503(과부하)을 돌려주면 가벼운 모델로 바꿔 재시도하고, 그래도 실패한 묶음은 건너뛰어서 하루치 전체가 날아가지 않게 했어요.

**수집이 늦게 끝나는 날**
첫 실행이 제한 시간에 걸린 날이 있어서 08:30에 보충 실행을 하나 더 두었어요. 보충 실행은 이미 본 URL을 빼고, 하루 상한에서 남은 자리만 채우고, 헤드라인과 디스코드 알림은 다시 보내지 않아요.

**Cache Components의 규칙**
`params`처럼 요청 때만 알 수 있는 값은 `Suspense` 안에서 읽어야 정적 셸을 만들 수 있어요. 상세 페이지, 모달, 현재 메뉴 강조(`usePathname`)를 모두 이 규칙에 맞춰 나눴어요.

**중복 소식**
같은 소식이 HN과 GeekNews에 동시에 올라오기도 해서 URL 단위로 중복을 없애고, 데이터베이스에 이미 있는 URL은 요약 전에 빼서 LLM 호출도 아껴요.

## 소스

- **릴리스**: [`collector/config.ts`](collector/config.ts)에 적은 21개 저장소(Next.js, React, Vue, Svelte, Astro, Vite, TypeScript, Tailwind CSS 등)의 정식 릴리스. canary, beta, rc는 빼요
- **커뮤니티**: Hacker News(100점 이상), GeekNews, Reddit(앱 키가 있을 때만)
- **기술블로그**: 토스, 당근, 카카오, 네이버 D2, React, Vercel, Chrome for Developers, Smashing Magazine
- **트렌딩**: GitHub Trending (daily)

## 기술 스택

- **사이트**: Next.js 16 (App Router, Cache Components, PPR), React 19, TypeScript, Tailwind CSS 4
- **데이터**: Supabase (Postgres, RLS 공개 읽기, `pg_trgm` 검색 인덱스)
- **수집**: Node 22 + tsx, fast-xml-parser, Gemini API
- **배포·자동화**: Vercel, GitHub Actions cron, Discord 웹훅

## 폴더 구조

```
src/
  app/
    page.tsx               오늘의 다이제스트 (ISR)
    archive/[date]/        날짜별 다이제스트 (SSG)
    item/[id]/             상세 전체 페이지
    @modal/(.)item/[id]/   상세 모달 (인터셉팅 라우트)
    search/  bookmarks/
    api/revalidate/        수집이 끝나면 캐시 태그를 무효화
  components/              DigestView, ReleaseShelf, ItemRow, Modal ...
  lib/                     data.ts(캐시된 조회), bookmarks.ts, date.ts
collector/
  sources.ts               소스별 수집기
  llm.ts                   요약·분류·헤드라인 (Gemini, 선택적으로 Groq)
  index.ts                 수집 → 제외 → 요약 → 선별 → 저장 → 재검증 → 알림
.github/workflows/daily-digest.yml
```

## 직접 실행하기

```bash
npm install
cp .env.example .env.local   # 아래 환경 변수 채우기
npm run dev                  # 사이트 (http://localhost:3000)
npm run collect -- --dry     # 수집만 해 보기 (AI·DB 사용 안 함)
npm run collect              # 전체 파이프라인
```

| 변수 | 쓰는 곳 | 설명 |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 사이트 | 읽기 전용 공개 키 |
| `NEXT_PUBLIC_SITE_URL` | 사이트 | 사이트맵, OG 이미지의 기준 주소 |
| `REVALIDATE_SECRET` | 둘 다 | `/api/revalidate` 호출용 비밀값 |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | 수집 | 쓰기용 키. 사이트에는 넣지 않아요 |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | 수집 | [Google AI Studio](https://aistudio.google.com)에서 무료로 발급 |
| `SITE_URL` | 수집 | 재검증을 요청할 배포 주소 |
| `DISCORD_WEBHOOK_URL` | 수집 | 없으면 알림을 건너뛰어요 |
| `GROQ_API_KEY`, `GROQ_MODEL` | 수집 | 선택. 넣으면 Gemini 대신 Groq를 써요 |

GitHub Actions에서는 같은 이름으로 저장소 Secrets(키)와 Variables(`SITE_URL`, `GEMINI_MODEL`)에 등록하면 돼요.
