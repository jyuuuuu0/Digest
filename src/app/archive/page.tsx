import type { Metadata } from "next";
import Link from "next/link";
import { getDigestDates } from "@/lib/data";
import { splitDate } from "@/lib/date";

export const metadata: Metadata = {
  title: "지난 소식",
  description: "날짜별로 모아 둔 지난 개발 소식 다이제스트",
  alternates: { canonical: "/archive" },
};

export default async function ArchivePage() {
  const digests = await getDigestDates();

  return (
    <div className="max-w-3xl pt-10 sm:pt-16">
      <h1 className="font-display mb-8 text-5xl font-extrabold tracking-tight">지난 소식</h1>
      {digests.length === 0 ? (
        <p className="text-muted">아직 쌓인 다이제스트가 없어요. 내일 아침 7시에 첫 기록이 생겨요.</p>
      ) : (
        <ol className="border-t-2 border-ink">
          {digests.map((d) => {
            const { month, day, weekday } = splitDate(d.date);
            return (
              <li key={d.date} className="border-b border-line">
                <Link
                  href={`/archive/${d.date}`}
                  className="group grid grid-cols-[5.5rem_1fr] gap-x-5 py-5 sm:grid-cols-[7rem_1fr]"
                >
                  <span className="font-display text-[2.25rem] leading-none font-extrabold tracking-tight group-hover:text-cobalt sm:text-[2.75rem]">
                    {month}.{String(day).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">
                    <span className="flex gap-3 text-[13px] text-muted">
                      <span>{weekday}요일</span>
                      <span>소식 {d.item_count}개</span>
                    </span>
                    <span className="mt-1 line-clamp-2 block text-[15px] leading-relaxed">
                      {d.headline.split("\n")[0]?.replace(/^[-•*]\s*/, "")}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
