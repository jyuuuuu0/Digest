const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isDateParam(value: string) {
  return DATE_RE.test(value) && !Number.isNaN(Date.parse(value));
}

/** "2026-12-08" → { month: 12, day: 8, weekday: "화" } */
export function splitDate(date: string) {
  const d = new Date(`${date}T00:00:00+09:00`);
  const weekday = new Intl.DateTimeFormat("ko-KR", {
    weekday: "short",
    timeZone: "Asia/Seoul",
  }).format(d);
  const [, month, day] = date.split("-").map(Number);
  return { month, day, weekday };
}

export function formatKoreanDate(date: string) {
  const { month, day, weekday } = splitDate(date);
  return `${month}월 ${day}일 (${weekday})`;
}
