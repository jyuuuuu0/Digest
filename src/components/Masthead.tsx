import { splitDate } from "@/lib/date";
import type { Digest } from "@/lib/types";

export function Masthead({ digest, label }: { digest: Digest; label?: string }) {
  const { month, day, weekday } = splitDate(digest.date);
  const lines = digest.headline.split("\n").filter(Boolean);

  return (
    <header className="pt-10 pb-6 sm:pt-16">
      {label && <p className="mb-2 text-sm text-muted">{label}</p>}
      <h1 className="masthead-date font-display flex items-end gap-3 leading-[0.85] font-extrabold tracking-[-0.04em]">
        <span className="text-[clamp(5rem,22vw,10.5rem)]">
          {month}.{String(day).padStart(2, "0")}
        </span>
        <span className="mb-[0.35em] text-2xl font-semibold tracking-normal text-muted sm:text-3xl">
          {weekday}
        </span>
      </h1>
      <ul className="mt-8 max-w-[60ch] space-y-2 text-[16px]">
        {lines.map((line) => (
          <li key={line} className="flex gap-3">
            <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-cobalt" />
            <span>{line.replace(/^[-•*]\s*/, "")}</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-muted">고른 소식 {digest.item_count}개</p>
    </header>
  );
}
