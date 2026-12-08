"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "오늘" },
  { href: "/archive", label: "지난 소식" },
  { href: "/search", label: "검색" },
  { href: "/bookmarks", label: "북마크" },
] as const;

// 현재 주소는 요청 때만 알 수 있어서, 정적 셸에는 강조 없는 메뉴(NavList)가 먼저 들어가고
// 이 컴포넌트가 Suspense 안에서 현재 메뉴를 강조한 버전으로 바꿉니다.
export function NavLinks() {
  return <NavList pathname={usePathname()} />;
}

export function NavList({ pathname }: { pathname: string | null }) {
  const isActive = (href: string) =>
    pathname != null && (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <nav aria-label="주요 메뉴" className="-mr-2">
      <ul className="flex text-[14px]">
        {NAV.map((n) => {
          const active = isActive(n.href);
          return (
            <li key={n.href}>
              <Link
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`block rounded-md px-2 py-1.5 whitespace-nowrap sm:px-3 ${
                  active ? "font-bold text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {n.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
