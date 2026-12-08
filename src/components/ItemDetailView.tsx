import Link from "next/link";
import { getRelated, type ItemDetail } from "@/lib/data";
import { formatKoreanDate } from "@/lib/date";
import { repoName, versionOf } from "@/lib/release";
import { categoryLabel } from "@/lib/types";
import { BookmarkButton } from "./BookmarkButton";
import { KindTag } from "./KindDot";

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** 수집 때 한 줄로 합쳐진 마크다운 발췌를 읽을 수 있게 다듬습니다. */
function tidyExcerpt(text: string) {
  return text
    .replace(/\s*#{1,6}\s+/g, "\n\n")
    .replace(/`/g, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\s+[-*]\s+(?=\S)/g, "\n• ")
    .trim();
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
  const version = isRelease ? versionOf(item.title) : null;

  return (
    <article>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
        <KindTag kind={item.kind} />
        <span>{item.source}</span>
        <span>{categoryLabel(item.category)}</span>
        {item.score != null && <span>{item.kind === "trending" ? `오늘 ★${item.score}` : `${item.score}점`}</span>}
        <Link href={`/archive/${item.digest_date}`} className="hover:text-ink">
          {formatKoreanDate(item.digest_date)} 다이제스트
        </Link>
      </p>

      {version && (
        <p className="mt-5 flex items-baseline gap-3">
          <span className="text-lg font-bold">{repoName(item.source)}</span>
          <span className="font-display text-5xl leading-none font-extrabold tracking-tight text-accent sm:text-6xl">
            {version}
          </span>
        </p>
      )}

      <div className="mt-3 flex items-start justify-between gap-4">
        <Title className={`font-display leading-tight font-extrabold tracking-tight ${version ? "text-xl text-muted sm:text-2xl" : "text-3xl sm:text-4xl"}`}>
          {item.title}
        </Title>
        <BookmarkButton item={item} />
      </div>

      <p className="mt-5 max-w-[62ch] text-[17px] leading-relaxed">{item.summary}</p>
      {item.why && (
        <p className="mt-4 max-w-[62ch] text-[15px] leading-relaxed">
          <span className="marker">{item.why}</span>
        </p>
      )}

      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-ink px-5 py-2.5 font-medium text-paper transition-colors hover:bg-accent-ink"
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
            {tidyExcerpt(item.context)}
          </blockquote>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-12" aria-labelledby="related">
          <h3 id="related" className="font-display mb-1 border-b-2 border-ink pb-2 text-xl font-bold">
            {isRelease ? `${item.source.split("/")[1]} 지난 소식과 관련 소식` : "관련 소식"}
          </h3>
          <ul>
            {related.map((r) => (
              <li key={r.id} className="border-b border-line">
                <Link href={`/item/${r.id}`} className="group block py-3">
                  <span className="font-medium group-hover:text-accent">{r.title}</span>
                  <span className="mt-0.5 block text-[13px] text-muted">
                    {r.source}, {formatKoreanDate(r.digest_date)}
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
