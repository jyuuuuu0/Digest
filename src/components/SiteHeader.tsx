import Link from "next/link";
import { Suspense } from "react";
import { NavLinks, NavList } from "./NavLinks";

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link href="/" className="font-display flex items-center gap-2 text-xl font-extrabold tracking-tight">
          <svg viewBox="0 0 20 20" className="size-5 text-cobalt" aria-hidden="true">
            <rect x="2" y="3" width="16" height="3" rx="1.5" fill="currentColor" />
            <rect x="2" y="8.5" width="11" height="3" rx="1.5" fill="currentColor" opacity=".6" />
            <rect x="2" y="14" width="7" height="3" rx="1.5" fill="currentColor" opacity=".3" />
          </svg>
          Digest
        </Link>
        <Suspense fallback={<NavList pathname={null} />}>
          <NavLinks />
        </Suspense>
      </div>
    </header>
  );
}
