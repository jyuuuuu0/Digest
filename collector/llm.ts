import type { Candidate } from "./sources";

// Gemini 무료 티어는 분당·하루 호출 수가 적어서, 기사 여러 개를 한 번에 묶어 요청합니다.
// 하루 실행에 보통 3~4회 호출: 요약 묶음 2~3회 + 헤드라인 1회.
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const CHUNK = 30;
const GAP_MS = 13_000; // 분당 5회 한도를 넘지 않도록

export type Enriched = {
  summary: string;
  why: string;
  category: "frontend" | "ai-tools" | "backend" | "infra" | "etc";
  importance: number;
};

const CATEGORIES = ["frontend", "ai-tools", "backend", "infra", "etc"] as const;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function generate(prompt: string): Promise<unknown> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY 가 없어요.");

  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" },
        }),
      },
    );

    if (res.status === 429 || res.status >= 500) {
      const wait = 30_000 * attempt;
      console.warn(`  ⏳ Gemini ${res.status}, ${wait / 1000}초 뒤 다시 시도 (${attempt}/3)`);
      await sleep(wait);
      continue;
    }
    if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`);

    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const raw = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    return JSON.parse(raw.replace(/^```(?:json)?\s*|\s*```$/g, ""));
  }
  throw new Error("Gemini 호출이 계속 실패했어요 (한도 초과 가능성).");
}

const ENRICH_PROMPT = `너는 한국의 프론트엔드 개발자를 위한 개발 뉴스 큐레이터야.
아래 항목마다 다음을 만들어 JSON 배열로만 답해. 항목 순서와 id 를 그대로 유지해.

- id: 입력의 id 그대로
- summary: 한국어 2~3문장 요약. 무엇이 나왔고/바뀌었고 핵심이 뭔지. 과장 없이 사실만.
- why: 프론트엔드 개발자 입장에서 왜 알아둘 만한지 한국어 한 문장. 별 의미 없으면 빈 문자열.
- category: "frontend" | "ai-tools" | "backend" | "infra" | "etc" 중 하나
  (frontend = UI 프레임워크, 빌드도구, CSS, 브라우저, 웹 표준, TS, 프론트 테스트 등
   ai-tools = AI 코딩도구, LLM, 에이전트, 개발 생산성 도구
   backend = 서버, DB, 런타임(Node/Bun/Deno), 언어
   infra = 클라우드, 배포, CI/CD, 보안 사고
   etc = 그 외 업계 소식)
- importance: 1~5 정수. 프론트엔드 개발자가 오늘 꼭 알아야 하면 5, 업계 전체가 떠들썩한 화제면 4 이상,
  사소한 패치나 홍보성 글은 1~2.

출력 형식: [{"id":0,"summary":"...","why":"...","category":"frontend","importance":4}, ...]

항목:
`;

export async function enrich(candidates: Candidate[]): Promise<Map<number, Enriched>> {
  const out = new Map<number, Enriched>();

  for (let start = 0; start < candidates.length; start += CHUNK) {
    if (start > 0) await sleep(GAP_MS);
    const chunk = candidates.slice(start, start + CHUNK);
    const payload = chunk.map((c, i) => ({
      id: start + i,
      kind: c.kind,
      source: c.source,
      title: c.title,
      url: c.url,
      score: c.score,
      context: c.context,
    }));

    console.log(`  🤖 요약 ${start + 1}~${start + chunk.length} / ${candidates.length}`);
    const result = (await generate(ENRICH_PROMPT + JSON.stringify(payload))) as Partial<
      Enriched & { id: number }
    >[];

    for (const r of Array.isArray(result) ? result : []) {
      if (typeof r.id !== "number" || !r.summary) continue;
      out.set(r.id, {
        summary: r.summary.trim(),
        why: (r.why ?? "").trim(),
        category: CATEGORIES.includes(r.category as Enriched["category"])
          ? (r.category as Enriched["category"])
          : "etc",
        importance: Math.min(5, Math.max(1, Math.round(Number(r.importance) || 3))),
      });
    }
  }
  return out;
}

export async function headline(
  items: { title: string; summary: string; category: string; importance: number }[],
): Promise<string> {
  await sleep(GAP_MS);
  const prompt = `아래는 오늘 고른 개발 소식이야. 프론트엔드 개발자가 아침에 10초 만에 읽을 "오늘의 핵심" 3~5줄을 한국어로 써.
- 한 줄에 한 소식, 한 문장, 40자 안팎
- 프론트엔드 소식을 먼저, 그다음 업계 전반의 큰 화제
- 마크다운이나 글머리 기호 없이 문장만
JSON으로만 답해: {"lines": ["...", "..."]}

소식:
${JSON.stringify(items.slice(0, 20))}`;
  const result = (await generate(prompt)) as { lines?: string[] };
  return (result.lines ?? []).map((l) => l.trim()).filter(Boolean).join("\n");
}
