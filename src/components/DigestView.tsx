"use client";

import { useState } from "react";
import { CATEGORIES, categoryLabel, type Category, type Item } from "@/lib/types";
import { ItemRow } from "./ItemRow";
import { ReleaseShelf } from "./ReleaseShelf";

type Filter = "all" | Category;

/**
 * 데스크톱: 왼쪽 칼럼(날짜·헤드라인·분류)과 오른쪽 목록의 2단.
 * 모바일: 날짜 아래에 가로 칩이 붙어 다니고, 릴리스는 가로로 넘겨 봅니다.
 */
export function DigestView({ items, masthead }: { items: Item[]; masthead: React.ReactNode }) {
  const [filter, setFilter] = useState<Filter>("all");

  const counts = new Map<Category, number>();
  for (const it of items) counts.set(it.category, (counts.get(it.category) ?? 0) + 1);
  const options = [
    { id: "all" as const, label: "전체", count: items.length },
    ...CATEGORIES.filter((c) => counts.has(c.id)).map((c) => ({
      id: c.id,
      label: c.label,
      count: counts.get(c.id) ?? 0,
    })),
  ];

  const visible = filter === "all" ? items : items.filter((i) => i.category === filter);
  const releases = visible.filter((i) => i.kind === "release");
  const others = visible.filter((i) => i.kind !== "release");
  const frontend = others.filter((i) => i.category === "frontend");
  const rest = others.filter((i) => i.category !== "frontend");

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] lg:gap-16">
      <aside>
        {masthead}
        <nav aria-label="분류로 거르기" className="sticky top-6 hidden pb-10 lg:block">
          <h2 className="mb-2 text-[13px] font-medium text-muted">분류</h2>
          <ul>
            {options.map((o) => {
              const active = filter === o.id;
              return (
                <li key={o.id}>
                  <button
                    type="button"
                    onClick={() => setFilter(o.id)}
                    aria-pressed={active}
                    className={`grid w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 rounded-lg px-3 py-2 text-left text-[15px] transition-colors ${
                      active ? "bg-ink text-paper" : "hover:bg-surface"
                    }`}
                  >
                    <span className={active ? "font-bold" : undefined}>{o.label}</span>
                    <span className={`text-[13px] tabular-nums ${active ? "text-paper/70" : "text-muted"}`}>
                      {o.count}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`col-span-2 h-1 rounded-full ${active ? "bg-paper/25" : "bg-line"}`}
                    >
                      <span
                        className={`block h-full rounded-full ${active ? "bg-paper" : "bg-cobalt/70"}`}
                        style={{ width: `${(o.count / Math.max(items.length, 1)) * 100}%` }}
                      />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <div className="min-w-0">
        <div
          role="group"
          aria-label="분류로 거르기"
          className="scrollbar-none sticky top-0 z-10 -mx-5 flex gap-2 overflow-x-auto border-y border-line bg-paper/90 px-5 py-2.5 backdrop-blur sm:-mx-8 sm:px-8 lg:hidden"
        >
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setFilter(o.id)}
              aria-pressed={filter === o.id}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[14px] whitespace-nowrap transition-colors ${
                filter === o.id ? "bg-ink font-bold text-paper" : "bg-surface text-muted hover:text-ink"
              }`}
            >
              {o.label} <span className="tabular-nums opacity-70">{o.count}</span>
            </button>
          ))}
        </div>

        <ReleaseShelf items={releases} />

        {filter === "all" ? (
          <>
            <Section title="프론트엔드" items={frontend} empty="오늘은 프론트엔드 소식이 없어요." />
            <Section title="그 밖에 화제인 것" items={rest} empty="오늘은 다른 분야 소식이 없어요." showCategory />
          </>
        ) : (
          <Section
            title={categoryLabel(filter)}
            items={others}
            empty={releases.length > 0 ? "이 분류는 위의 릴리스가 전부예요." : "이 분류의 소식이 없어요."}
          />
        )}
      </div>
    </div>
  );
}

function Section({
  title,
  items,
  empty,
  showCategory = false,
}: {
  title: string;
  items: Item[];
  empty: string;
  showCategory?: boolean;
}) {
  return (
    <section className="mt-12" aria-label={title}>
      <h2 className="font-display flex items-baseline gap-2 border-b-2 border-ink pb-2 text-2xl font-bold tracking-tight">
        {title}
        <span className="text-base font-medium text-muted">{items.length}</span>
      </h2>
      {items.length === 0 ? (
        <p className="py-6 text-muted">{empty}</p>
      ) : (
        items.map((item) => <ItemRow key={item.id} item={item} showCategory={showCategory} />)
      )}
    </section>
  );
}
