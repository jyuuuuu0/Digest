import Link from "next/link";

const NAV = [
  { href: "/", label: "오늘" },
  { href: "/archive", label: "지난 소식" },
  { href: "/search", label: "검색" },
  { href: "/bookmarks", label: "북마크" },
] as const;

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-3xl items-baseline justify-between gap-4 px-5 pt-6 pb-2 sm:px-8">
      <Link href="/" className="font-display text-xl font-extrabold tracking-tight">
        Digest
      </Link>
      <nav aria-label="주요 메뉴">
        <ul className="flex gap-4 text-sm text-muted sm:gap-6">
          {NAV.map((n) => (
            <li key={n.href}>
              <Link href={n.href} className="hover:text-ink">
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
