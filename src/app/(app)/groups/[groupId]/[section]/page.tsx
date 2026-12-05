import { notFound } from "next/navigation";
import { PagePlaceholder } from "@/components/layout/page-placeholder";

/*
 * Trang tạm cho các phân hệ chưa làm. Route thật (ví dụ `[groupId]/meetings`)
 * được Next.js ưu tiên hơn route động này, nên thêm vào là thay thế ngay.
 */
const SECTIONS: Record<string, string> = {
  members: "Thành viên",
  chat: "Nhắn tin",
  resources: "Tài nguyên",
  tasks: "Nhiệm vụ",
  meetings: "Lịch họp",
  settings: "Quản lý nhóm",
};

export default async function GroupSectionPage({
  params,
}: PageProps<"/groups/[groupId]/[section]">) {
  const { section } = await params;
  if (!Object.hasOwn(SECTIONS, section)) notFound();
  return <PagePlaceholder title={SECTIONS[section]} description="Chưa làm." />;
}
