import type { Metadata } from "next";
import Link from "next/link";
import { getDigestDates } from "@/lib/data";
import { formatKoreanDate } from "@/lib/date";

export const metadata: Metadata = {
  title: "지난 소식",
  description: "날짜별로 모아 둔 지난 개발 소식 다이제스트",
  alternates: { canonical: "/archive" },
};

export default async function ArchivePage() {
  const digests = await getDigestDates();

  return (
    <div className="pt-10 sm:pt-16">
      <h1 className="font-display mb-8 text-5xl font-extrabold tracking-tight">지난 소식</h1>
      {digests.length === 0 ? (
        <p className="text-muted">아직 쌓인 다이제스트가 없어요.</p>
      ) : (
        <ol>
          {digests.map((d) => (
            <li key={d.date} className="border-t border-line">
              <Link href={`/archive/${d.date}`} className="group block py-5">
                <p className="flex items-baseline justify-between gap-4">
                  <span className="font-bold group-hover:text-cobalt">{formatKoreanDate(d.date)}</span>
                  <span className="text-sm text-muted">{d.item_count}개</span>
                </p>
                <p className="mt-1 line-clamp-2 max-w-[62ch] text-[15px] text-muted">
                  {d.headline.split("\n")[0]?.replace(/^[-•*]\s*/, "")}
                </p>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
