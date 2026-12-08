import { KIND_LABEL, type Kind } from "@/lib/types";

/** 소식 종류. 릴리스만 포인트 색으로 강조하고 나머지는 차분하게 둡니다. */
export function KindTag({ kind }: { kind: Kind }) {
  return (
    <span className={kind === "release" ? "font-bold text-accent-ink" : "font-medium text-ink"}>
      {KIND_LABEL[kind]}
    </span>
  );
}
