import { KIND_LABEL, type Kind } from "@/lib/types";

const DOT: Record<Kind, string> = {
  release: "bg-k-release",
  community: "bg-k-community",
  blog: "bg-k-blog",
  trending: "bg-k-trending",
};

export function KindTag({ kind }: { kind: Kind }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-medium text-ink">
      <span aria-hidden="true" className={`size-2 rounded-[3px] ${DOT[kind]}`} />
      {KIND_LABEL[kind]}
    </span>
  );
}
