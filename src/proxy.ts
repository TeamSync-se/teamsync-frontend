import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";

const AUTH_PATHS = ["/login", "/register"];

/**
 * Chặn trang theo cookie phiên. Chỉ kiểm tra cookie có tồn tại (cookie hết hạn
 * không được gửi lên), không gọi backend; dữ liệu do backend tự bảo vệ.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const signedIn = Boolean(request.cookies.get(SESSION_COOKIE)?.value);
  const isAuthPath = AUTH_PATHS.includes(pathname);

  if (isAuthPath && signedIn) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  if (!isAuthPath && !signedIn) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/dashboard/:path*",
    "/groups/:path*",
    "/invitations/:path*",
    "/profile/:path*",
  ],
};
