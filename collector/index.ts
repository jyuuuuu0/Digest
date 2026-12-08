/**
 * 매일 아침 실행되는 수집 파이프라인.
 * 수집 → 이미 본 소식 제외 → AI 요약·분류 → 선별 → Supabase 저장 → 사이트 재검증 → 디스코드 알림
 *
 *   npm run collect            실제 실행
 *   npm run collect -- --dry   수집만 해서 출력 (AI·DB·알림 없음)
 */
import { createClient } from "@supabase/supabase-js";
import { DAILY_MAX } from "./config";
import { enrich, headline } from "./llm";
import { collectAll, type Candidate } from "./sources";

try {
  process.loadEnvFile(".env.local");
} catch {
  // CI 에서는 환경변수로 들어옵니다.
}

const DRY = process.argv.includes("--dry");
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());

function env(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`환경변수 ${name} 가 필요해요.`);
  return v;
}

async function main() {
  console.log(`📰 Digest ${today}${DRY ? " (dry run)" : ""}`);
  console.log("1. 수집");
  let candidates = await collectAll();
  console.log(`   후보 ${candidates.length}개`);

  if (DRY) {
    for (const c of candidates) console.log(`   [${c.kind}] ${c.source} | ${c.title} (${c.score ?? "-"})`);
    return;
  }

  const db = makeDb();

  console.log("2. 이미 다룬 소식 제외");
  candidates = await excludeSeen(db, candidates);
  console.log(`   새 후보 ${candidates.length}개`);
  if (candidates.length === 0) {
    console.log("   새 소식이 없어서 종료해요.");
    return;
  }

  console.log("3. AI 요약·분류");
  const enriched = await enrich(candidates);
  console.log(`   요약 완료 ${enriched.size}/${candidates.length}`);
  if (enriched.size === 0) throw new Error("AI 요약이 하나도 성공하지 못했어요. 나중에 다시 실행하세요.");

  console.log("4. 선별");
  const rows = candidates
    .map((c, i) => ({ c, e: enriched.get(i) }))
    .filter((x): x is { c: Candidate; e: NonNullable<typeof x.e> } => !!x.e)
    .map(({ c, e }) => ({
      digest_date: today,
      kind: c.kind,
      source: c.source,
      title: c.title,
      url: c.url,
      summary: e.summary,
      why: e.why || null,
      category: e.category,
      importance: e.importance,
      score: c.score,
      published_at: c.published_at,
      context: c.context || null,
    }));

  // 같은 날 두 번째(보충) 실행이면 헤드라인과 알림은 첫 실행 것을 유지합니다.
  const { data: existing } = await db
    .from("digests")
    .select("headline,item_count")
    .eq("date", today)
    .maybeSingle();
  const isFirstRun = !existing;
  // 보충 실행은 하루 상한(DAILY_MAX)에서 이미 저장한 만큼을 뺀 자리만 채웁니다.
  const room = Math.max(0, DAILY_MAX - (existing?.item_count ?? 0));

  const releases = rows.filter((r) => r.kind === "release");
  const others = rows
    .filter((r) => r.kind !== "release" && r.importance >= 2)
    .sort((a, b) => b.importance - a.importance || (b.score ?? 0) - (a.score ?? 0))
    .slice(0, room);
  const selected = [...releases, ...others];
  console.log(`   릴리스 ${releases.length} + 그 외 ${others.length}`);

  const top = [...selected].sort(
    (a, b) =>
      Number(b.category === "frontend") - Number(a.category === "frontend") ||
      b.importance - a.importance,
  );


  console.log(`5. 헤드라인${isFirstRun ? "" : " (보충 실행이라 건너뜀)"}`);
  const head = isFirstRun
    ? await headline(
        top.map((r) => ({ title: r.title, summary: r.summary, category: r.category, importance: r.importance })),
      )
    : existing.headline;

  console.log("6. 저장");
  const { error: dErr } = await db.from("digests").upsert({
    date: today,
    headline: head,
    item_count: (existing?.item_count ?? 0) + selected.length,
  });
  if (dErr) throw dErr;
  const { error: iErr } = await db.from("items").upsert(selected, { onConflict: "url", ignoreDuplicates: true });
  if (iErr) throw iErr;
  console.log(`   ${selected.length}개 저장`);

  console.log("7. 사이트 재검증");
  await revalidate();

  console.log(`8. 디스코드 알림${isFirstRun ? "" : " (보충 실행이라 건너뜀)"}`);
  if (isFirstRun) await notifyDiscord(head, top);

  console.log("✅ 완료");
}

function makeDb() {
  return createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false },
  });
}

async function excludeSeen(db: ReturnType<typeof makeDb>, list: Candidate[]) {
  const seen = new Set<string>();
  for (let i = 0; i < list.length; i += 100) {
    const urls = list.slice(i, i + 100).map((c) => c.url);
    const { data, error } = await db.from("items").select("url").in("url", urls);
    if (error) throw error;
    for (const row of (data ?? []) as { url: string }[]) seen.add(row.url);
  }
  return list.filter((c) => !seen.has(c.url));
}

async function revalidate() {
  const site = process.env.SITE_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!site || !secret) return console.log("   SITE_URL/REVALIDATE_SECRET 없음, 건너뜀");
  const res = await fetch(`${site.replace(/\/$/, "")}/api/revalidate`, {
    method: "POST",
    headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
    body: JSON.stringify({ date: today }),
  });
  console.log(`   ${res.status} ${await res.text()}`);
}

async function notifyDiscord(head: string, top: { title: string; url: string; category: string }[]) {
  const hook = process.env.DISCORD_WEBHOOK_URL;
  if (!hook) return console.log("   DISCORD_WEBHOOK_URL 없음, 건너뜀");
  const site = process.env.SITE_URL?.replace(/\/$/, "");
  const [, m, d] = today.split("-").map(Number);
  const links = top
    .slice(0, 5)
    .map((r) => `• [${r.title.slice(0, 90)}](${r.url})`)
    .join("\n");

  const res = await fetch(hook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: "Digest",
      embeds: [
        {
          title: `${m}월 ${d}일 개발 소식`,
          url: site,
          description: `${head}\n\n${links}`.slice(0, 4000),
          color: 0x2f5bea,
          footer: site ? { text: "전체 보기는 제목을 누르세요" } : undefined,
        },
      ],
    }),
  });
  console.log(`   ${res.status}`);
}

main().catch((err) => {
  console.error("❌", err);
  process.exit(1);
});
