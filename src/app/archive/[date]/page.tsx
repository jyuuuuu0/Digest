import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DigestView } from "@/components/DigestView";
import { Masthead } from "@/components/Masthead";
import { getDigestByDate, getDigestDates } from "@/lib/data";
import { formatKoreanDate, isDateParam } from "@/lib/date";

const PLACEHOLDER = "0000-00-00";

// SSG: 최근 14일은 빌드 때 미리 만들고, 그보다 오래된 날짜는 첫 방문 때 만들어 캐시합니다.
export async function generateStaticParams() {
  const dates = await getDigestDates(14);
  if (dates.length === 0) return [{ date: PLACEHOLDER }];
  return dates.map((d) => ({ date: d.date }));
}

export async function generateMetadata({ params }: PageProps<"/archive/[date]">): Promise<Metadata> {
  const { date } = await params;
  if (!isDateParam(date)) return {};
  const data = await getDigestByDate(date);
  if (!data) return {};
  return {
    title: `${formatKoreanDate(date)} 개발 소식`,
    description: data.digest.headline.split("\n").slice(0, 2).join(" "),
    alternates: { canonical: `/archive/${date}` },
  };
}

export default async function ArchiveDatePage({ params }: PageProps<"/archive/[date]">) {
  const { date } = await params;
  if (!isDateParam(date)) notFound();

  const data = await getDigestByDate(date);
  if (!data) notFound();

  return (
    <DigestView
      items={data.items}
      masthead={<Masthead digest={data.digest} label={`${date.slice(0, 4)}년, 지난 다이제스트`} />}
    />
  );
}
