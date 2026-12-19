import { Info } from "lucide-react";

type GroupLeaderBannerProps = {
  groupName: string;
};

export function GroupLeaderBanner({ groupName }: GroupLeaderBannerProps) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-primary-fixed-dim bg-primary-subtle p-4 text-body-md text-primary-text">
      <Info
        className="mt-0.5 size-4 shrink-0 text-primary-container"
        aria-hidden="true"
      />
      <p className="min-w-0 break-words">
        Bạn đang thao tác với quyền{" "}
        <strong className="text-primary">Trưởng nhóm</strong> của nhóm{" "}
        <strong className="text-primary">&ldquo;{groupName}&rdquo;</strong>.
        Bạn có thể mời thành viên mới hoặc loại bỏ thành viên khỏi nhóm.
      </p>
    </div>
  );
}
