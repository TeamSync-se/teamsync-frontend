/**
 * Phiên đăng nhập: `accessToken` của backend nằm trong cookie do frontend đặt
 * (mục 5 của `docs/api/auth.md` bên backend). Cookie hết hạn thì trình duyệt tự bỏ.
 */
export const SESSION_COOKIE = "teamsync_token";

const SESSION_CHANGED = "teamsync:session-changed";
let observedToken: string | null | undefined;
let sessionVersion = 0;

/** Mã phiên cục bộ, không đưa token vào query key hoặc dữ liệu lưu trên đĩa. */
export function getSessionVersion(): number {
  const token = getAccessToken();
  if (token !== observedToken) {
    observedToken = token;
    sessionVersion++;
  }
  return sessionVersion;
}

/** Theo dõi cả cookie đổi ở tab khác và cookie tự hết hạn. */
export function subscribeSession(listener: () => void): () => void {
  window.addEventListener(SESSION_CHANGED, listener);
  window.addEventListener("focus", listener);
  document.addEventListener("visibilitychange", listener);
  const timer = window.setInterval(listener, 1000);
  return () => {
    window.removeEventListener(SESSION_CHANGED, listener);
    window.removeEventListener("focus", listener);
    document.removeEventListener("visibilitychange", listener);
    window.clearInterval(timer);
  };
}

function writeCookie(value: string, expires: Date): void {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${SESSION_COOKIE}=${value}; Path=/; SameSite=Lax; Expires=${expires.toUTCString()}${secure}`;
  window.dispatchEvent?.(new Event(SESSION_CHANGED));
}

export function saveSession(accessToken: string, expiresAt: string): void {
  writeCookie(encodeURIComponent(accessToken), new Date(expiresAt));
}

export function clearSession(): void {
  writeCookie("", new Date(0));
}

/** Trả `null` khi chưa đăng nhập hoặc khi chạy phía server. */
export function getAccessToken(): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${SESSION_COOKIE}=`;
  const entry = document.cookie
    .split("; ")
    .find((item) => item.startsWith(prefix));
  return entry ? decodeURIComponent(entry.slice(prefix.length)) : null;
}

/** Chỉ nhận đường dẫn nội bộ, để `?next=` không dẫn người dùng sang trang khác. */
export function safeNextPath(next: string | null): string {
  if (!next?.startsWith("/")) return "/dashboard";

  try {
    const origin = window.location.origin;
    const url = new URL(next, origin);
    // Đường dẫn bắt đầu bằng // có thể lại bị hiểu là URL sang tên miền khác.
    if (url.origin !== origin || url.pathname.startsWith("//")) {
      return "/dashboard";
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/dashboard";
  }
}
