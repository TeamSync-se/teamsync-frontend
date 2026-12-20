"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

type GroupMembersToolbarProps = {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  visibleCount: number;
  totalCount: number;
};

export function GroupMembersToolbar({
  searchQuery,
  onSearchChange,
  visibleCount,
  totalCount,
}: GroupMembersToolbarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="w-full sm:max-w-sm">
        <Input
          type="search"
          leading={<Search className="size-4" />}
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Tìm theo tên hoặc email..."
          aria-label="Tìm theo tên hoặc email"
        />
      </div>
      <p className="text-body-md text-secondary-text">
        Hiển thị {visibleCount} trên {totalCount} thành viên
      </p>
    </div>
  );
}
