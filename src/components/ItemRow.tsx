import Link from "next/link";
import { categoryLabel, type Item } from "@/lib/types";
import { BookmarkButton } from "./BookmarkButton";
import { KindTag } from "./KindDot";

function scoreText(item: Item) {
  if (item.score == null) return null;
  if (item.kind === "community") return `${item.score}점`;
  if (item.kind === "trending") return `오늘 ★${item.score}`;
  return null;
}

export function ItemRow({
  item,
  showDate = false,
  showCategory = false,
}: {
  item: Item;
  showDate?: boolean;
  showCategory?: boolean;
}) {
  const major = item.importance >= 4;
  const score = scoreText(item);

  return (
    <article className="grid grid-cols-[1fr_auto] gap-x-3 border-t border-line py-6 first:border-t-0">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
          <KindTag kind={item.kind} />
          <span>{item.source}</span>
          {score && <span>{score}</span>}
          {showCategory && <span>{categoryLabel(item.category)}</span>}
          {showDate && <span>{item.digest_date}</span>}
        </p>
        <h3
          className={`mt-2 leading-snug font-bold tracking-[-0.01em] ${
            major ? "text-[20px] sm:text-[22px]" : "text-[17px]"
          }`}
        >
          <Link
            href={`/item/${item.id}`}
            scroll={false}
            className="decoration-accent decoration-2 underline-offset-4 hover:underline"
          >
            {item.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 max-w-[64ch] text-[15px] leading-relaxed">{item.summary}</p>
        {item.why && (
          <p className="mt-3 max-w-[64ch] text-[14px] leading-relaxed">
            <span className="marker">{item.why}</span>
          </p>
        )}
      </div>
      <div className="-mt-1.5">
        <BookmarkButton item={item} />
      </div>
    </article>
  );
}
