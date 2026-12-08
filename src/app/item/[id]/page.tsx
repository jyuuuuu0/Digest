import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/DetailSkeleton";
import { ItemDetailView } from "@/components/ItemDetailView";
import { getItem, getRecentItemIds } from "@/lib/data";

// 상세 페이지(전체 화면): 주소를 직접 열거나 새로고침했을 때 보입니다.
// 목록에서 누르면 @modal/(.)item/[id] 가 가로채서 모달로 보여줍니다.
// 렌더링: 최근 소식은 빌드 때 만들고, 나머지는 첫 방문 때 셸을 먼저 보낸 뒤 완성본을 캐시(ISR)합니다.
export async function generateStaticParams() {
  const ids = await getRecentItemIds();
  if (ids.length === 0) return [{ id: "0" }];
  return ids.map((id) => ({ id: String(id) }));
}

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({ params }: PageProps<"/item/[id]">): Promise<Metadata> {
  const id = parseId((await params).id);
  const item = id ? await getItem(id) : null;
  if (!item) return {};
  return {
    title: item.title,
    description: item.summary,
    alternates: { canonical: `/item/${item.id}` },
    openGraph: { title: item.title, description: item.summary, type: "article" },
  };
}

export default function ItemPage({ params }: PageProps<"/item/[id]">) {
  return (
    <div className="max-w-3xl pt-10 sm:pt-16">
      <Suspense fallback={<DetailSkeleton />}>
        <ItemContent params={params} />
      </Suspense>
    </div>
  );
}

async function ItemContent({ params }: Pick<PageProps<"/item/[id]">, "params">) {
  const id = parseId((await params).id);
  const item = id ? await getItem(id) : null;
  if (!item) notFound();
  return <ItemDetailView item={item} />;
}
