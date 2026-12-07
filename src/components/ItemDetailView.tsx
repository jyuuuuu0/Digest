import Link from "next/link";
import { getRelated, type ItemDetail } from "@/lib/data";
import { formatKoreanDate } from "@/lib/date";
import { categoryLabel, KIND_LABEL } from "@/lib/types";
import { BookmarkButton } from "./BookmarkButton";

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export async function ItemDetailView({
  item,
  headingLevel = 1,
}: {
  item: ItemDetail;
  headingLevel?: 1 | 2;
}) {
  const related = await getRelated(item);
  const Title = headingLevel === 1 ? "h1" : "h2";
  const isRelease = item.kind === "release";

  return (
    <article>
      <p className="flex flex-wrap gap-x-3 text-[13px] text-muted">
        <span className={isRelease ? "font-medium text-cobalt" : undefined}>
          {KIND_LABEL[item.kind]}
        </span>
        <span>{item.source}</span>
        <span>{categoryLabel(item.category)}</span>
        {item.score != null && <span>{item.kind === "trending" ? `오늘 ★${item.score}` : `${item.score}점`}</span>}
        <Link href={`/archive/${item.digest_date}`} className="hover:text-ink">
          {formatKoreanDate(item.digest_date)} 다이제스트
        </Link>
      </p>

      <div className="mt-3 flex items-start justify-between gap-4">
        <Title className="font-display text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">
          {item.title}
        </Title>
        <BookmarkButton item={item} />
      </div>

      <p className="mt-5 max-w-[62ch] text-[17px] leading-relaxed">{item.summary}</p>
      {item.why && (
        <p className="mt-4 max-w-[62ch] border-l-2 border-cobalt pl-4 text-[15px] text-muted">
          {item.why}
        </p>
      )}

      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-cobalt px-5 py-2.5 font-medium text-paper hover:opacity-90"
      >
        원문 열기
        <span className="text-sm opacity-80">{hostOf(item.url)}</span>
      </a>

      {item.context && (
        <section className="mt-10" aria-labelledby="excerpt">
          <h3 id="excerpt" className="mb-3 text-sm font-medium text-muted">
            {isRelease ? "릴리스 노트 발췌" : "원문 발췌"}
          </h3>
          <blockquote className="max-w-[68ch] rounded-lg bg-surface px-5 py-4 text-[14px] leading-relaxed whitespace-pre-line text-muted">
            {item.context}
          </blockquote>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-12" aria-labelledby="related">
          <h3 id="related" className="font-display mb-1 text-xl font-bold">
            {isRelease ? `${item.source.split("/")[1]} 지난 소식과 관련 소식` : "관련 소식"}
          </h3>
          <ul>
            {related.map((r) => (
              <li key={r.id} className="border-t border-line">
                <Link href={`/item/${r.id}`} className="group block py-3">
                  <span className="font-medium group-hover:text-cobalt">{r.title}</span>
                  <span className="mt-0.5 block text-[13px] text-muted">
                    {r.source} {formatKoreanDate(r.digest_date)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
