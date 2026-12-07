# Digest

프론트엔드 개발자를 위한 개인용 일일 개발 뉴스 다이제스트.
매일 아침 7시(KST)에 공식 릴리스, 커뮤니티 화제, 기술블로그, GitHub 트렌딩을 모아 AI가 한국어로 요약·분류하고, 디스코드로 알려줍니다.

## 구조

```
GitHub Actions (매일 07:00 KST)
  └ collector/  수집 → 중복 제외 → Gemini 요약·분류 → 선별 → Supabase 저장
                → /api/revalidate 호출 → 디스코드 알림
Next.js (Vercel)
  └ src/app/    Supabase 에서 읽어 렌더링
```

## 렌더링 전략

| 경로 | 방식 | 이유 |
|---|---|---|
| `/` 오늘의 다이제스트 | ISR (`'use cache'` + `cacheTag('digest')`) | 하루 1회 바뀜. 수집이 끝나면 태그 재검증으로 다시 생성 |
| `/archive/[date]` | SSG (`generateStaticParams` 최근 14일, 나머지는 첫 방문 때 생성) | 지난 날짜는 바뀌지 않음 |
| `/search?q=` | SSR (PPR: 폼은 정적 셸, 결과는 Suspense 안에서 요청 시 렌더) | 검색어마다 결과가 다름 |
| `/bookmarks` | CSR (`useSyncExternalStore` + localStorage) | 데이터가 브라우저에만 있음 |
| 카테고리 필터 | 클라이언트 상태 | 받은 데이터 안에서 즉시 거르기 |

## 소스

- 릴리스: `collector/config.ts` 의 GitHub 저장소 목록 (정식 릴리스만)
- 커뮤니티: Hacker News(100점 이상), GeekNews, Reddit(앱 키가 있을 때만)
- 기술블로그: 국내외 RSS
- 트렌딩: GitHub Trending (daily)

## 실행

```bash
cp .env.example .env.local   # 값 채우기
npm run dev                  # 사이트
npm run collect -- --dry     # 수집만 해 보기 (AI·DB 없음)
npm run collect              # 전체 파이프라인
```
