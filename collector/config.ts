// 수집 대상 설정. 추적하고 싶은 저장소나 피드가 생기면 여기만 고치면 됩니다.

/** 공식 릴리스를 추적할 GitHub 저장소 (정식 릴리스만, 프리릴리스 제외) */
export const RELEASE_REPOS = [
  // 프론트엔드 프레임워크
  "vercel/next.js",
  "facebook/react",
  "vuejs/core",
  "sveltejs/svelte",
  "withastro/astro",
  "remix-run/react-router",
  // 빌드·툴링
  "vitejs/vite",
  "microsoft/TypeScript",
  "rolldown/rolldown",
  "oxc-project/oxc",
  "biomejs/biome",
  "pnpm/pnpm",
  // 스타일·UI·데이터
  "tailwindlabs/tailwindcss",
  "shadcn-ui/ui",
  "TanStack/query",
  // 테스트
  "vitest-dev/vitest",
  "microsoft/playwright",
  "storybookjs/storybook",
  // 런타임
  "nodejs/node",
  "oven-sh/bun",
  "denoland/deno",
];

/** 커뮤니티 화제 기준 */
export const HN_MIN_POINTS = 100;
export const HN_MAX = 15;
export const REDDIT_SUBS = ["webdev", "reactjs", "javascript"];
export const REDDIT_MIN_SCORE = 50;
export const REDDIT_PER_SUB = 5;
export const GEEKNEWS_MAX = 15;
export const TRENDING_MAX = 10;

/** 기술블로그 RSS/Atom 피드 */
export const BLOG_FEEDS: { name: string; url: string }[] = [
  { name: "토스 기술블로그", url: "https://toss.tech/rss.xml" },
  { name: "당근 테크", url: "https://medium.com/feed/daangn" },
  { name: "우아한형제들 기술블로그", url: "https://techblog.woowahan.com/feed/" },
  { name: "카카오 기술블로그", url: "https://tech.kakao.com/feed/" },
  { name: "네이버 D2", url: "https://d2.naver.com/d2.atom" },
  { name: "React 블로그", url: "https://react.dev/rss.xml" },
  { name: "Vercel 블로그", url: "https://vercel.com/atom" },
  { name: "Chrome for Developers", url: "https://developer.chrome.com/static/blog/feed.xml" },
  { name: "Smashing Magazine", url: "https://www.smashingmagazine.com/feed/" },
];
export const BLOG_MAX = 10;
/** 블로그는 글이 뜸해서 더 넓게 보고, 이미 다룬 글은 DB 에서 걸러냅니다 */
export const BLOG_WINDOW_HOURS = 72;

/** 릴리스를 뺀 하루 최대 소식 수 */
export const DAILY_MAX = 25;

/** 이 시간 안에 올라온 것만 모읍니다 (하루 1회 실행 + 여유분) */
export const WINDOW_HOURS = 26;
