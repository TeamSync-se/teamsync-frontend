"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getSessionVersion } from "@/lib/session";
import { SessionStompClient } from "@/lib/stomp-client";

const RealtimeContext = createContext<SessionStompClient | null>(null);

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const [client] = useState(() => new SessionStompClient(getSessionVersion()));
  useEffect(() => () => client.dispose(), [client]);
  return <RealtimeContext.Provider value={client}>{children}</RealtimeContext.Provider>;
}

export function useStompClient(): SessionStompClient {
  const client = useContext(RealtimeContext);
  if (!client) throw new Error("Thiếu RealtimeProvider cho phiên đăng nhập.");
  return client;
}
