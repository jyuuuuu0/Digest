import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";

// 수집 스크립트가 DB 저장을 마친 뒤 호출합니다.
// POST /api/revalidate  { date: "2026-12-08" }  +  Authorization: Bearer <REVALIDATE_SECRET>
export async function POST(request: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ revalidated: false, message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { date?: string };
  const tags = ["digest", "digest-dates"];
  if (body.date) tags.push(`digest-${body.date}`);

  for (const tag of tags) revalidateTag(tag, "max");

  return Response.json({ revalidated: true, tags });
}
