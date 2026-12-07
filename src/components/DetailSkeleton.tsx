export function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="불러오는 중" className="animate-pulse motion-reduce:animate-none">
      <div className="h-4 w-48 rounded bg-line" />
      <div className="mt-4 h-9 w-4/5 rounded bg-line" />
      <div className="mt-6 space-y-2">
        <div className="h-4 w-full rounded bg-line" />
        <div className="h-4 w-11/12 rounded bg-line" />
        <div className="h-4 w-2/3 rounded bg-line" />
      </div>
    </div>
  );
}
