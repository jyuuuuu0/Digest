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
