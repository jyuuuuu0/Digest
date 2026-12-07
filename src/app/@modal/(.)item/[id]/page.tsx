import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailSkeleton } from "@/components/DetailSkeleton";
import { ItemDetailView } from "@/components/ItemDetailView";
import { Modal } from "@/components/Modal";
import { getItem } from "@/lib/data";

// Intercepting Route: 사이트 안에서 /item/[id] 로 이동하면 이 모달이 대신 열립니다.
// 주소는 /item/[id] 로 바뀌어서 그대로 공유할 수 있고, 뒤로 가기로 닫힙니다.
export default function ItemModal({ params }: PageProps<"/item/[id]">) {
  return (
    <Modal>
      <Suspense fallback={<DetailSkeleton />}>
        <ModalContent params={params} />
      </Suspense>
    </Modal>
  );
}

async function ModalContent({ params }: Pick<PageProps<"/item/[id]">, "params">) {
  const id = Number((await params).id);
  const item = Number.isInteger(id) && id > 0 ? await getItem(id) : null;
  if (!item) notFound();
  return <ItemDetailView item={item} headingLevel={2} />;
}
