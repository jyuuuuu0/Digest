"use client";

import Link from "next/link";
import { ItemRow } from "@/components/ItemRow";
import { useBookmarks } from "@/lib/bookmarks";

// CSR: 북마크는 이 브라우저의 localStorage 에만 있어서 서버에서는 알 수 없습니다.
export function BookmarkList() {
  const bookmarks = useBookmarks();

  if (bookmarks.length === 0) {
    return (
      <p className="text-muted">
        소식 옆의 책갈피 버튼을 누르면 여기에 모여요.{" "}
        <Link href="/" className="text-accent-ink underline underline-offset-4">
          오늘의 소식 보기
        </Link>
      </p>
    );
  }

  return (
    <>
      <p className="mb-2 text-sm text-muted">
        저장한 소식 {bookmarks.length}개 (이 브라우저에만 저장돼요)
      </p>
      {bookmarks.map((item) => (
        <ItemRow key={item.url} item={item} showDate />
      ))}
    </>
  );
}
