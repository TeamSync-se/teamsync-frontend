"use client";

import {
  QueryClient,
  QueryClientContext,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useContext, useState, type ReactNode } from "react";

type TasksQueryProviderProps = {
  children: ReactNode;
};

/**
 * Dùng chung QueryClient từ layout cha nếu đã có (khi PR #34 của `(app)` được merge),
 * chỉ tạo provider cục bộ khi chưa có provider ở phía trên.
 */
export function TasksQueryProvider({ children }: TasksQueryProviderProps) {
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
    <QueryClientProvider client={fallbackClient}>{children}</QueryClientProvider>
  );
}
