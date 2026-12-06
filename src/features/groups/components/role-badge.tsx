import { Badge } from "@/components/ui/badge";
import type { GroupRole } from "../types";

export function RoleBadge({ role }: { role: GroupRole }) {
  return role === "LEADER" ? (
    <Badge tone="info">Trưởng nhóm</Badge>
  ) : (
    <Badge>Thành viên</Badge>
  );
}
