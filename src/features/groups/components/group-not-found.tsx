import Link from "next/link";
import { Card } from "@/components/ui/card";

/** Trạng thái khi nhóm không tồn tại hoặc người dùng không còn trong nhóm. */
export function GroupNotFound() {
  return (
    <Card className="flex flex-col items-center gap-3 text-center">
      <p role="alert" className="text-error">
        Không tìm thấy nhóm
      </p>
      <Link href="/groups" className="text-label-md text-primary-container hover:underline">
        Quay lại Nhóm của tôi
      </Link>
    </Card>
  );
}
