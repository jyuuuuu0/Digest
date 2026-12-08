import type { Metadata } from "next";
import { BookmarkList } from "./BookmarkList";

export const metadata: Metadata = {
  title: "북마크",
  robots: { index: false },
};

export default function BookmarksPage() {
  return (
    <div className="max-w-3xl pt-10 sm:pt-16">
      <h1 className="font-display mb-6 text-5xl font-extrabold tracking-tight">북마크</h1>
      <BookmarkList />
    </div>
  );
}
