"use client";

import { toggleBookmark, useBookmarks } from "@/lib/bookmarks";
import type { Item } from "@/lib/types";

export function BookmarkButton({ item }: { item: Item }) {
  const bookmarks = useBookmarks();
  const saved = bookmarks.some((b) => b.url === item.url);

  return (
    <button
      type="button"
      onClick={() => toggleBookmark(item)}
      aria-pressed={saved}
      aria-label={saved ? `북마크에서 빼기: ${item.title}` : `북마크에 저장: ${item.title}`}
      title={saved ? "북마크에서 빼기" : "나중에 읽기"}
      className={`grid size-9 place-items-center rounded-full transition-colors ${
        saved ? "text-accent-ink" : "text-muted/50 hover:text-ink"
      }`}
    >
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path
          d="M6 3.5h12a.5.5 0 0 1 .5.5v16.2a.3.3 0 0 1-.48.24L12 16l-6.02 4.44a.3.3 0 0 1-.48-.24V4a.5.5 0 0 1 .5-.5Z"
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
