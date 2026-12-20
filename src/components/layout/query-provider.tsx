"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { SessionQueryProvider } from "@/components/layout/session-query-provider";
import { getSessionVersion, subscribeSession } from "@/lib/session";

/** QueryClient dùng chung cho mọi trang đã đăng nhập. */
export function QueryProvider({ children }: { children: ReactNode }) {
  const version = useSyncExternalStore(subscribeSession, getSessionVersion, () => 0);
  return <SessionQueryProvider key={version}>{children}</SessionQueryProvider>;
}
