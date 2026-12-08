import type { Metadata } from "next";
import { Suspense } from "react";
import { ItemRow } from "@/components/ItemRow";
import { searchItems } from "@/lib/data";

export const metadata: Metadata = {
  title: "검색",
  robots: { index: false },
};

// SSR: 검색어(searchParams)는 요청 때만 알 수 있어서, 폼은 정적 셸에 포함되고
// 결과 부분만 Suspense 경계 안에서 요청마다 서버에서 렌더링됩니다.
export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="max-w-3xl pt-10 sm:pt-16">
      <h1 className="font-display mb-6 text-5xl font-extrabold tracking-tight">검색</h1>
      <Suspense fallback={<SearchForm />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function SearchForm({ defaultValue = "" }: { defaultValue?: string }) {
  return (
    <form action="/search" role="search" className="flex gap-2">
      <label htmlFor="q" className="sr-only">
        검색어
      </label>
      <input
        id="q"
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="예: Next.js, Vite, 번들러"
        className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-4 py-2.5 placeholder:text-muted focus:border-accent focus:outline-none"
      />
      <button
        type="submit"
        className="rounded-lg bg-ink px-5 py-2.5 font-medium text-paper transition-colors hover:bg-accent-ink"
      >
        검색
      </button>
    </form>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  const items = query ? await searchItems(query) : [];

  return (
    <>
      <SearchForm defaultValue={query} />
      <div className="mt-8">
        {!query ? (
          <p className="text-muted">제목이나 요약에 들어간 단어로 지난 소식까지 찾을 수 있어요.</p>
        ) : items.length === 0 ? (
          <p className="text-muted">
            &lsquo;{query}&rsquo;에 맞는 소식이 없어요. 더 짧은 단어나 영어 이름으로 찾아보세요.
          </p>
        ) : (
          <>
            <p className="mb-2 text-sm text-muted">
              &lsquo;{query}&rsquo; 검색 결과 {items.length}개
            </p>
            {items.map((item) => (
              <ItemRow key={item.id} item={item} showDate />
            ))}
          </>
        )}
      </div>
    </>
  );
}
