"use client";

import {
  ArrowLeft,
  Calendar,
  FolderOpen,
  LayoutDashboard,
  MessageSquare,
  SquareCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useGroup } from "../hooks";
import { RoleBadge } from "./role-badge";

const ITEMS = [
  { path: "", label: "Tổng quan nhóm", icon: LayoutDashboard },
  { path: "/members", label: "Thành viên", icon: Users },
  { path: "/chat", label: "Nhắn tin", icon: MessageSquare },
  { path: "/resources", label: "Tài nguyên", icon: FolderOpen },
  { path: "/tasks", label: "Nhiệm vụ", icon: SquareCheck },
  { path: "/meetings", label: "Lịch họp", icon: Calendar },
];

type GroupSidebarNavProps = {
  groupId: string;
  onNavigate?: () => void;
};

/** Điều hướng trong một nhóm. Phân hệ mới chỉ cần thêm route dưới `/groups/[groupId]`. */
export function GroupSidebarNav({ groupId, onNavigate }: GroupSidebarNavProps) {
  const pathname = usePathname();
  const { data: group } = useGroup(groupId);
  const base = `/groups/${groupId}`;

  return (
    <nav aria-label="Điều hướng nhóm" className="flex flex-1 flex-col gap-2 overflow-y-auto p-2">
      {group && (
        <div className="flex flex-col items-start gap-1 rounded-md bg-surface-container-low p-3">
          <span className="text-label-sm text-secondary-text">Nhóm hiện tại</span>
          <span className="w-full truncate text-label-md">{group.name}</span>
          <RoleBadge role={group.myRole} />
        </div>
      )}
      <ul className="flex flex-1 flex-col gap-1">
        {ITEMS.map(({ path, label, icon: Icon }) => {
          const href = `${base}${path}`;
          const active = path
            ? pathname === href || pathname.startsWith(`${href}/`)
            : pathname === href;
          return (
            <li key={label}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-label-md transition-colors ${
                  active
                    ? "bg-primary-subtle text-primary-container"
                    : "text-secondary-text hover:bg-background hover:text-primary-text"
                }`}
              >
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
      <Link
        href="/groups"
        onClick={onNavigate}
        className="flex items-center gap-3 rounded-md px-3 py-2 text-label-md text-secondary-text hover:bg-background"
      >
        <ArrowLeft className="size-5 shrink-0" aria-hidden="true" />
        Quay lại Nhóm của tôi
      </Link>
    </nav>
  );
}
