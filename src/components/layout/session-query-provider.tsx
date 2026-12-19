"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { RealtimeProvider } from "@/lib/realtime";

/** Cache và socket cùng vòng đời phiên, kể cả khi tài khoản đổi trong tab khác. */
export function SessionQueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 30_000 } },
  }));
  useEffect(() => () => { void client.cancelQueries(); client.clear(); }, [client]);
  return <QueryClientProvider client={client}><RealtimeProvider>{children}</RealtimeProvider></QueryClientProvider>;
}
