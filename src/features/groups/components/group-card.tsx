import { ArrowRight, FolderKanban, Users } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import type { Group } from "../types";
import { RoleBadge } from "./role-badge";

export function GroupCard({ group }: { group: Group }) {
  return (
    <Card className="flex h-full flex-col gap-4">
      <div className="flex items-start justify-between gap-2">
        <span className="flex size-10 items-center justify-center rounded-lg bg-primary-subtle text-primary-container">
          <FolderKanban className="size-5" aria-hidden="true" />
        </span>
        <RoleBadge role={group.myRole} />
      </div>
      <div className="flex-1">
        <h2 className="text-headline-sm break-words">{group.name}</h2>
        {group.description && (
          <p className="mt-1 line-clamp-2 break-words text-secondary-text">
            {group.description}
          </p>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
        <span className="flex items-center gap-1 text-label-sm text-secondary-text">
          <Users className="size-4" aria-hidden="true" />
          {group.memberCount} thành viên
        </span>
        <Link
          href={`/groups/${group.id}`}
          className="inline-flex h-9 items-center gap-1 rounded-md bg-primary-container px-3 text-label-md text-on-primary hover:bg-primary-hover"
        >
          Truy cập nhóm
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
}
