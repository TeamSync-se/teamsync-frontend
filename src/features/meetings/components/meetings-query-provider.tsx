"use client";

import {
  QueryClient,
  QueryClientContext,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useContext, useState, type ReactNode } from "react";

type MeetingsQueryProviderProps = {
  children: ReactNode;
};

/**
 * Dùng chung QueryClient từ layout cha nếu đã có (ví dụ QueryProvider của `(app)`),
 * chỉ tạo provider cục bộ khi chưa có provider phía trên.
 */
export function MeetingsQueryProvider({
  children,
}: MeetingsQueryProviderProps) {
  const existingClient = useContext(QueryClientContext);
  const [fallbackClient] = useState(
    () =>
      existingClient ??
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            staleTime: 30_000,
          },
        },
      }),
  );

  if (existingClient) {
    return <>{children}</>;
  }

  return (
    <QueryClientProvider client={fallbackClient}>
      {children}
    </QueryClientProvider>
  );
}
