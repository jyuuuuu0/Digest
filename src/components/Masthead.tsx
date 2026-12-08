import { splitDate } from "@/lib/date";
import type { Digest } from "@/lib/types";

export function Masthead({ digest, label }: { digest: Digest; label?: string }) {
  const { month, day, weekday } = splitDate(digest.date);
  const lines = digest.headline.split("\n").filter(Boolean);

  return (
    <header className="pt-8 pb-6 sm:pt-12 lg:pt-14">
      <p className="text-[14px] font-medium text-muted">{label ?? `${weekday}요일 아침의 개발 소식`}</p>
      <h1 className="masthead-date font-display mt-1 text-[clamp(4.5rem,24vw,7.5rem)] leading-[0.85] font-extrabold tracking-[-0.045em] lg:text-[6.25rem]">
        <span className="sr-only">
          {month}월 {day}일 {weekday}요일
        </span>
        <span aria-hidden="true">
          {month}
          <span className="text-accent">.</span>
          {String(day).padStart(2, "0")}
        </span>
      </h1>
      <ul className="mt-7 max-w-[60ch] space-y-2.5 text-[15px] leading-relaxed">
        {lines.map((line) => (
          <li key={line} className="flex gap-3">
            <span aria-hidden="true" className="mt-[0.75em] h-0.5 w-3 shrink-0 rounded-full bg-accent" />
            <span>{line.replace(/^[-•*]\s*/, "")}</span>
          </li>
        ))}
      </ul>
    </header>
  );
}
