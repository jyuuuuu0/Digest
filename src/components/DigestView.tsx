"use client";

import { useState } from "react";
import { CATEGORIES, categoryLabel, type Category, type Item } from "@/lib/types";
import { ItemRow } from "./ItemRow";

type Filter = "all" | Category;

export function DigestView({ items }: { items: Item[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  const counts = new Map<Category, number>();
  for (const it of items) counts.set(it.category, (counts.get(it.category) ?? 0) + 1);

  const frontend = items.filter((i) => i.category === "frontend");
  const rest = items.filter((i) => i.category !== "frontend");
  const filtered = filter === "all" ? items : items.filter((i) => i.category === filter);

  return (
    <>
      <div
        role="group"
        aria-label="카테고리로 거르기"
        className="sticky top-0 z-10 -mx-5 mb-2 flex gap-2 overflow-x-auto bg-paper/90 px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8"
      >
        <Chip active={filter === "all"} onClick={() => setFilter("all")}>
          전체 {items.length}
        </Chip>
        {CATEGORIES.filter((c) => counts.has(c.id)).map((c) => (
          <Chip key={c.id} active={filter === c.id} onClick={() => setFilter(c.id)}>
            {c.label} {counts.get(c.id)}
          </Chip>
        ))}
      </div>

      {filter === "all" ? (
        <>
          <Section title="프론트엔드" items={frontend} empty="오늘은 프론트엔드 소식이 없어요." />
          <Section title="그 밖에 화제인 것" items={rest} empty="오늘은 다른 분야 소식이 없어요." />
        </>
      ) : (
        <Section title={categoryLabel(filter)} items={filtered} empty="이 분류의 소식이 없어요." />
      )}
    </>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-full border px-3.5 py-1 text-sm whitespace-nowrap transition-colors ${
        active
          ? "border-cobalt bg-cobalt text-paper"
          : "border-line text-muted hover:border-muted hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function Section({ title, items, empty }: { title: string; items: Item[]; empty: string }) {
  return (
    <section className="mt-10" aria-label={title}>
      <h2 className="font-display mb-1 text-2xl font-bold tracking-tight">{title}</h2>
      {items.length === 0 ? (
        <p className="border-t border-line py-5 text-muted">{empty}</p>
      ) : (
        items.map((item) => <ItemRow key={item.id} item={item} />)
      )}
    </section>
  );
}
