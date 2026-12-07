"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

export function Modal({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label="소식 상세"
      // Esc 또는 닫기 버튼 → dialog 가 닫히면 이전 주소로 돌아갑니다.
      onClose={() => router.back()}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      className="m-0 mt-auto h-[92dvh] max-h-none w-full max-w-none overflow-y-auto rounded-t-2xl bg-paper p-0 text-ink backdrop:bg-[#1c2433]/45 sm:m-auto sm:h-auto sm:max-h-[86dvh] sm:max-w-2xl sm:rounded-2xl"
    >
      <div className="sticky top-0 z-10 flex justify-end bg-paper/90 px-3 pt-3 backdrop-blur">
        <button
          type="button"
          onClick={() => ref.current?.close()}
          className="grid size-9 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink"
          aria-label="닫기"
        >
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="px-6 pb-10 sm:px-10">{children}</div>
    </dialog>
  );
}
