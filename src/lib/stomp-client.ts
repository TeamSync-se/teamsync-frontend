import { Client, type IFrame, type StompSubscription } from "@stomp/stompjs";
import { redirectToLogin } from "@/lib/api-client";
import { getApiUrl } from "@/lib/env";
import { getAccessToken, getSessionVersion } from "@/lib/session";

export type RealtimeStatus = "connecting" | "connected" | "reconnecting";
type Listener = {
  onMessage: (raw: unknown) => void;
  onConnect: () => void;
  onStatus: (status: RealtimeStatus, message: string | null) => void;
  onNotFound: () => void;
};
type Channel = {
  listeners: Set<Listener>;
  denied?: boolean;
  wire?: StompSubscription;
  receipt?: string;
};

export function getStompBrokerUrl(): string {
  const url = new URL(getApiUrl());
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.pathname = `${url.pathname.replace(/\/+$/, "")}/ws`;
  return url.toString();
}

/** Một transport cho cả phiên; mỗi destination chỉ có một SUBSCRIBE trên socket. */
export class SessionStompClient {
  private client: Client | null = null;
  private channels = new Map<string, Channel>();
  private status: RealtimeStatus = "connecting";
  private message: string | null = null;
  private sequence = 0;
  private disposed = false;

  constructor(private readonly version: number) {}

  private current(): boolean {
    return !this.disposed && this.version === getSessionVersion();
  }

  subscribe(destination: string, listener: Listener): () => void {
    // React Strict Mode có thể đăng ký lại sau chu kỳ setup/cleanup ban đầu.
    if (this.version === getSessionVersion()) this.disposed = false;
    if (!this.current()) return () => {};
    const channel = this.channels.get(destination) ?? { listeners: new Set<Listener>() };
    this.channels.set(destination, channel);
    channel.listeners.add(listener);
    if (channel.denied) {
      listener.onNotFound();
    } else {
      listener.onStatus(this.status, this.message);
      if (this.client?.connected) {
        if (!channel.wire) this.attach(destination, channel);
        listener.onConnect();
      } else {
        this.start();
      }
    }
    return () => {
      channel.listeners.delete(listener);
      if (channel.listeners.size > 0 || this.channels.get(destination) !== channel) return;
      if (this.client?.connected) channel.wire?.unsubscribe();
      this.channels.delete(destination);
      this.stopIfIdle();
    };
  }

  private stopIfIdle() {
    if ([...this.channels.values()].some((channel) => !channel.denied)) return;
    void this.client?.deactivate();
    this.client = null;
    this.status = "connecting";
    this.message = null;
  }

  private publish(status: RealtimeStatus, message: string | null = null) {
    this.status = status;
    this.message = message;
    for (const channel of this.channels.values()) {
      if (channel.denied) continue;
      for (const listener of channel.listeners) listener.onStatus(status, message);
    }
  }

  private attach(destination: string, channel: Channel) {
    const client = this.client;
    if (!client?.connected || channel.denied) return;
    channel.receipt = `session-${this.version}-subscription-${++this.sequence}`;
    channel.wire = client.subscribe(destination, (frame) => {
      if (!this.current() || this.client !== client || channel.denied || this.channels.get(destination) !== channel) return;
      let raw: unknown;
      try { raw = JSON.parse(frame.body); } catch { return; }
      for (const listener of channel.listeners) listener.onMessage(raw);
    }, { receipt: channel.receipt });
  }

  private handleError(frame: IFrame) {
    if (!this.current()) return;
    const code = frame.headers.message;
    if (code === "UNAUTHORIZED") {
      this.dispose();
      redirectToLogin();
      return;
    }
    if (code === "NOT_FOUND") {
      // Backend phản chiếu receipt của SUBSCRIBE trong ERROR: loại đúng kênh bị từ chối.
      const receipt = frame.headers["receipt-id"];
      for (const channel of this.channels.values()) {
        if (channel.denied || (receipt && channel.receipt !== receipt)) continue;
        // Chỉ giữ từ chối trong vòng đời owner hiện tại, không chặn lần mở mới.
        channel.denied = true;
        channel.wire = undefined;
        for (const listener of channel.listeners) listener.onNotFound();
      }
      this.stopIfIdle();
    }
    this.publish("reconnecting", frame.body.trim() || "Kết nối thời gian thực đang bị gián đoạn.");
  }

  private start() {
    if (this.client || !this.current()) return;
    const token = getAccessToken();
    if (!token) { redirectToLogin(); return; }
    const client = new Client({
      brokerURL: getStompBrokerUrl(),
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      connectHeaders: { Authorization: `Bearer ${token}` },
      beforeConnect: () => {
        if (this.client !== client) { void client.deactivate(); return; }
        if (!getAccessToken()) {
          this.dispose();
          redirectToLogin();
        } else if (!this.current()) {
          this.dispose();
        } else {
          client.connectHeaders = { Authorization: `Bearer ${getAccessToken()}` };
        }
      },
      onConnect: () => {
        if (!this.current() || this.client !== client) return;
        this.publish("connected");
        for (const [destination, channel] of this.channels) {
          if (channel.denied) continue;
          this.attach(destination, channel);
          for (const listener of channel.listeners) listener.onConnect();
        }
      },
      onStompError: (frame) => { if (this.client === client) this.handleError(frame); },
      onWebSocketClose: () => {
        if (this.client !== client) return;
        for (const channel of this.channels.values()) channel.wire = undefined;
        if (this.current()) this.publish("reconnecting", this.message);
      },
    });
    this.client = client;
    client.activate();
  }

  dispose() {
    this.disposed = true;
    this.channels.clear();
    void this.client?.deactivate();
    this.client = null;
  }
}
