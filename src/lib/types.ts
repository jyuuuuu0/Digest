export const CATEGORIES = [
  { id: "frontend", label: "프론트엔드" },
  { id: "ai-tools", label: "AI·개발도구" },
  { id: "backend", label: "백엔드·런타임" },
  { id: "infra", label: "인프라·DevOps" },
  { id: "etc", label: "기타" },
] as const;

export type Category = (typeof CATEGORIES)[number]["id"];

export const KIND_LABEL = {
  release: "릴리스",
  community: "커뮤니티",
  blog: "기술블로그",
  trending: "트렌딩",
} as const;

export type Kind = keyof typeof KIND_LABEL;

export type Item = {
  id: number;
  digest_date: string;
  kind: Kind;
  source: string;
  title: string;
  url: string;
  summary: string;
  why: string | null;
  category: Category;
  importance: number;
  score: number | null;
  published_at: string | null;
};

export type Digest = {
  date: string;
  headline: string;
  item_count: number;
};

export function categoryLabel(id: Category) {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}
