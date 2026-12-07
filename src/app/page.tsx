import { DigestView } from "@/components/DigestView";
import { Masthead } from "@/components/Masthead";
import { getLatestDigest } from "@/lib/data";

// ISR: getLatestDigest 는 'use cache' + cacheTag('digest') 로 캐시됩니다.
// 매일 아침 수집이 끝나면 /api/revalidate 가 태그를 무효화하고, 다음 방문 때 새로 만들어집니다.
export default async function TodayPage() {
  const data = await getLatestDigest();

  if (!data) {
    return (
      <div className="pt-16">
        <h1 className="font-display text-4xl font-extrabold">아직 모인 소식이 없어요</h1>
        <p className="mt-4 text-muted">
          수집 작업이 처음 실행되면 여기에 오늘의 다이제스트가 나타나요. GitHub Actions에서
          &lsquo;Daily digest&rsquo; 워크플로를 직접 실행해 볼 수 있어요.
        </p>
      </div>
    );
  }

  return (
    <>
      <Masthead digest={data.digest} />
      <DigestView items={data.items} />
    </>
  );
}
