export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap justify-between gap-x-6 gap-y-2 px-5 py-8 text-[13px] text-muted sm:px-8">
        <p>매일 아침 7시에 릴리스, 커뮤니티, 기술블로그, 트렌딩을 모아 한국어로 요약해요.</p>
        <a
          href="https://github.com/jyuuuuu0/Digest"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-ink"
        >
          GitHub에서 코드 보기
        </a>
      </div>
    </footer>
  );
}
