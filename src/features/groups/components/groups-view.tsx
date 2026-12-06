"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CreateGroupModal } from "./create-group-modal";
import { GroupList } from "./group-list";

/** Màn hình 2.1 Danh sách nhóm và 2.2 Modal tạo nhóm. */
export function GroupsView() {
  const [creating, setCreating] = useState(false);
  const openModal = () => setCreating(true);

  return (
    <div className="flex flex-col gap-margin">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-headline-lg">Nhóm của tôi</h1>
          <p className="mt-1 text-secondary-text">
            Quản lý và truy cập các không gian làm việc nhóm bạn đang tham gia.
          </p>
        </div>
        <Button onClick={openModal}>
          <Plus className="size-4" aria-hidden="true" />
          Tạo nhóm
        </Button>
      </div>
      <GroupList onCreate={openModal} />
      <CreateGroupModal open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}
