import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_URL 과 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY 를 .env.local 에 설정하세요.",
  );
}

// 읽기 전용 클라이언트. 쓰기는 수집 스크립트가 service role 키로만 합니다.
export const supabase = createClient(url, key, {
  auth: { persistSession: false },
});
