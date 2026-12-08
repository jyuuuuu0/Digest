import Link from "next/link";
import { repoName, versionOf } from "@/lib/release";
import type { Item } from "@/lib/types";

export function ReleaseShelf({ items }: { items: Item[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="releases" className="pt-8 lg:pt-14">
      <h2 id="releases" className="font-display mb-4 flex items-baseline gap-2 text-2xl font-bold tracking-tight">
        새로 나온 릴리스
        <span className="text-base font-medium text-muted">{items.length}</span>
      </h2>
      <ul className="scrollbar-none -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-2 lg:overflow-visible lg:px-0 xl:grid-cols-3">
        {items.map((item, i) => {
          const version = versionOf(item.title);
          return (
            <li
              key={item.id}
              className="shelf-card w-[min(78vw,280px)] shrink-0 snap-start lg:w-auto"
              style={{ "--i": i } as React.CSSProperties}
            >
              <Link
                href={`/item/${item.id}`}
                scroll={false}
                className="group flex h-full flex-col rounded-xl border border-line bg-surface p-4 transition-colors hover:border-cobalt"
              >
                <span className="truncate text-[14px] font-bold">{repoName(item.source)}</span>
                <span className="font-display mt-1 truncate text-[2rem] leading-none font-extrabold tracking-tight text-cobalt">
                  {version ?? item.title}
                </span>
                <span className="mt-3 line-clamp-3 text-[13.5px] leading-relaxed text-muted group-hover:text-ink">
                  {item.summary}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
