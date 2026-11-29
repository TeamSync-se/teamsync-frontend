"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { errorMessage } from "@/lib/form-errors";
import { useMyGroups } from "../hooks";
import { GroupCard } from "./group-card";

const GRID = "grid gap-gutter sm:grid-cols-2 xl:grid-cols-3";

/** Danh sách nhóm với đủ bốn trạng thái; tìm kiếm lọc trên dữ liệu đã tải. */
export function GroupList({ onCreate }: { onCreate: () => void }) {
  const { data: groups, error, isPending, refetch, isFetching } = useMyGroups();
  const [keyword, setKeyword] = useState("");

  if (isPending) {
    return (
      <div className={GRID} role="status" aria-label="Đang tải danh sách nhóm">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-48 animate-pulse rounded-lg border border-border bg-surface-container-low"
          />
        ))}
      </div>
    );
  }

  if (!groups) {
    return (
      <Card className="flex flex-col items-center gap-3 text-center">
        <p role="alert" className="text-error">
          {errorMessage(error)}
        </p>
        <Button variant="secondary" onClick={() => refetch()} disabled={isFetching}>
          Thử lại
        </Button>
      </Card>
    );
  }

  if (groups.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-3 text-center">
        <p className="text-secondary-text">Bạn chưa tham gia nhóm nào.</p>
        <Button onClick={onCreate}>Tạo nhóm</Button>
      </Card>
    );
  }

  const query = keyword.trim().toLocaleLowerCase("vi");
  const visible = groups.filter((group) =>
    group.name.toLocaleLowerCase("vi").includes(query),
  );

  return (
    <div className="flex flex-col gap-gutter">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <Input
            type="search"
            aria-label="Tìm kiếm theo tên nhóm"
            placeholder="Tìm kiếm theo tên nhóm..."
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
        </div>
        <span className="text-label-sm text-secondary-text">
          Hiển thị: {visible.length} nhóm
        </span>
      </div>
      {visible.length === 0 ? (
        <p className="text-secondary-text">Không có nhóm nào khớp từ khóa.</p>
      ) : (
        <ul className={GRID}>
          {visible.map((group) => (
            <li key={group.id} className="min-w-0">
              <GroupCard group={group} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
