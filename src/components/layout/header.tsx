import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/features/auth/hooks";
import { clearSession } from "@/lib/session";
import { BellIcon, MenuIcon } from "./nav-items";

/** Chữ cái đầu của họ và tên, ví dụ "Nguyễn Văn An" thành "NA". */
function initials(fullName: string): string {
  const words = fullName.trim().split(/\s+/);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map((word) => word.charAt(0).toLocaleUpperCase("vi")).join("");
}

type HeaderProps = {
  onMenuClick: () => void;
};

export function Header({ onMenuClick }: HeaderProps) {
  const { data: user } = useCurrentUser();
  const router = useRouter();
  const queryClient = useQueryClient();

  const logout = () => {
    clearSession();
    // Xoá dữ liệu đã cache của người vừa đăng xuất.
    queryClient.clear();
    router.replace("/login");
  };

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-surface px-4">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Mở menu"
        className="rounded-md p-2 text-secondary-text hover:bg-background md:hidden"
      >
        <MenuIcon />
      </button>
      <div className="ml-auto flex items-center gap-2">
        {/* TODO(#26): nối thông báo khi có API */}
        <button
          type="button"
          aria-label="Thông báo"
          className="rounded-md p-2 text-secondary-text hover:bg-background"
        >
          <BellIcon />
        </button>
        {user && (
          <span className="hidden text-label-md sm:inline">{user.fullName}</span>
        )}
        <div
          aria-hidden="true"
          className="flex size-8 items-center justify-center rounded-full bg-primary-subtle text-label-sm text-primary-container"
        >
          {user ? initials(user.fullName) : ""}
        </div>
        <button
          type="button"
          onClick={logout}
          aria-label="Đăng xuất"
          title="Đăng xuất"
          className="rounded-md p-2 text-secondary-text hover:bg-background"
        >
          <LogOut className="size-5" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
