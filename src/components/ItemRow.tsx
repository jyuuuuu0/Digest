import Link from "next/link";
import { categoryLabel, KIND_LABEL, type Item } from "@/lib/types";
import { BookmarkButton } from "./BookmarkButton";

export function ItemRow({ item, showDate = false }: { item: Item; showDate?: boolean }) {
  const isRelease = item.kind === "release";
  return (
    <article className="group relative grid grid-cols-[1fr_auto] gap-x-4 border-t border-line py-5">
      <div className="min-w-0">
        <p className="mb-1 flex flex-wrap gap-x-3 text-[13px] text-muted">
          <span className={isRelease ? "font-medium text-cobalt" : undefined}>
            {KIND_LABEL[item.kind]}
          </span>
          <span>{item.source}</span>
          {item.score != null && item.kind === "community" && <span>{item.score}점</span>}
          <span>{categoryLabel(item.category)}</span>
          {showDate && <span>{item.digest_date}</span>}
        </p>
        <h3 className="text-[17px] leading-snug font-bold">
          <Link
            href={`/item/${item.id}`}
            scroll={false}
            className="decoration-cobalt decoration-2 underline-offset-4 hover:underline"
          >
            {item.title}
          </Link>
        </h3>
        <p className="mt-2 max-w-[62ch] text-[15px]">{item.summary}</p>
        {item.why && (
          <p className="mt-2 max-w-[62ch] border-l-2 border-cobalt pl-3 text-[14px] text-muted">
            {item.why}
          </p>
        )}
      </div>
      <BookmarkButton item={item} />
    </article>
  );
}
