import { cacheLife, cacheTag } from "next/cache";
import { supabase } from "./supabase";
import type { Digest, Item } from "./types";

const ITEM_COLUMNS =
  "id,digest_date,kind,source,title,url,summary,why,category,importance,score,published_at";

export type DigestWithItems = { digest: Digest; items: Item[] };

async function loadDigest(date: string): Promise<DigestWithItems | null> {
  const [{ data: digest }, { data: items, error }] = await Promise.all([
    supabase.from("digests").select("date,headline,item_count").eq("date", date).maybeSingle(),
    supabase
      .from("items")
      .select(ITEM_COLUMNS)
      .eq("digest_date", date)
      .order("importance", { ascending: false })
      .order("score", { ascending: false, nullsFirst: false }),
  ]);
  if (error) throw error;
  if (!digest) return null;
  return { digest, items: (items ?? []) as Item[] };
}

/**
 * ISR: 오늘의 다이제스트.
 * 수집 스크립트가 끝나면 /api/revalidate 가 'digest' 태그를 무효화해서 다시 만들어집니다.
 */
export async function getLatestDigest(): Promise<DigestWithItems | null> {
  "use cache";
  cacheTag("digest");
  cacheLife("days");

  const { data } = await supabase
    .from("digests")
    .select("date")
    .order("date", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!data) return null;
  return loadDigest(data.date);
}

/** SSG: 지난 날짜는 바뀌지 않으므로 사실상 영구 캐시. 같은 날 재수집하면 날짜 태그로 무효화. */
export async function getDigestByDate(date: string): Promise<DigestWithItems | null> {
  "use cache";
  cacheTag(`digest-${date}`);
  cacheLife("max");
  return loadDigest(date);
}

export async function getDigestDates(limit = 365): Promise<Digest[]> {
  "use cache";
  cacheTag("digest-dates");
  cacheLife("days");

  const { data, error } = await supabase
    .from("digests")
    .select("date,headline,item_count")
    .order("date", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export type ItemDetail = Item & { context: string | null };

/** 상세: 한 번 저장된 소식은 바뀌지 않으므로 첫 방문 때 만들어 오래 캐시합니다. */
export async function getItem(id: number): Promise<ItemDetail | null> {
  "use cache";
  cacheTag(`item-${id}`);
  cacheLife("max");

  const { data, error } = await supabase
    .from("items")
    .select(`${ITEM_COLUMNS},context`)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as ItemDetail | null;
}

/** 관련 소식: 같은 출처(예: 같은 저장소의 지난 릴리스) 먼저, 모자라면 같은 분류로 채웁니다. */
export async function getRelated(item: Item, limit = 5): Promise<Item[]> {
  "use cache";
  cacheTag("digest");
  cacheLife("days");

  const [{ data: sameSource }, { data: sameCategory }] = await Promise.all([
    supabase
      .from("items")
      .select(ITEM_COLUMNS)
      .eq("source", item.source)
      .neq("id", item.id)
      .order("digest_date", { ascending: false })
      .limit(limit),
    supabase
      .from("items")
      .select(ITEM_COLUMNS)
      .eq("category", item.category)
      .neq("id", item.id)
      .order("digest_date", { ascending: false })
      .order("importance", { ascending: false })
      .limit(limit),
  ]);

  // 커뮤니티·트렌딩은 출처(Hacker News 등)가 같아도 주제가 달라서 같은 분류만 봅니다.
  const bySource = item.kind === "release" || item.kind === "blog" ? (sameSource ?? []) : [];
  const seen = new Set<number>();
  return [...bySource, ...(sameCategory ?? [])]
    .filter((i) => !seen.has(i.id) && seen.add(i.id))
    .slice(0, limit) as Item[];
}

/** 빌드 때 미리 만들어 둘 최근 소식 id */
export async function getRecentItemIds(limit = 30): Promise<number[]> {
  "use cache";
  cacheTag("digest");
  cacheLife("days");

  const { data } = await supabase
    .from("items")
    .select("id")
    .order("digest_date", { ascending: false })
    .order("importance", { ascending: false })
    .limit(limit);
  return (data ?? []).map((r) => r.id as number);
}

/** SSR: 검색어마다 결과가 다르므로 캐시하지 않습니다. */
export async function searchItems(query: string): Promise<Item[]> {
  const q = query.trim().replace(/[%_,()]/g, " ");
  if (!q) return [];
  const { data, error } = await supabase
    .from("items")
    .select(ITEM_COLUMNS)
    .or(`title.ilike.%${q}%,summary.ilike.%${q}%`)
    .order("digest_date", { ascending: false })
    .limit(50);
  if (error) throw error;
  return (data ?? []) as Item[];
}
