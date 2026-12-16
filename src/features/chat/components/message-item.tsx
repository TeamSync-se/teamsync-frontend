import { Badge } from "@/components/ui/badge";
import { initials } from "@/lib/initials";
import { formatMessageTime } from "../format";
import type { Message } from "../types";

type MessageItemProps = {
  message: Message;
  isOwn: boolean;
};

export function MessageItem({ message, isOwn }: MessageItemProps) {
  const senderInitials = initials(message.sender.fullName);
  const sentTime = formatMessageTime(message.createdAt);

  return (
    <div
      className={`flex items-start gap-2.5 ${isOwn ? "flex-row-reverse" : "flex-row"}`}
    >
      <div
        aria-hidden="true"
        className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-label-sm font-semibold ${
          isOwn
            ? "bg-primary-container text-on-primary"
            : "bg-surface-container-high text-primary-text"
        }`}
      >
        {senderInitials}
      </div>

      <div
        className={`flex min-w-0 max-w-[85%] flex-col gap-1 sm:max-w-[75%] ${
          isOwn ? "items-end" : "items-start"
        }`}
      >
        <div
          className={`flex flex-wrap items-center gap-1.5 ${
            isOwn ? "justify-end" : "justify-start"
          }`}
        >
          {isOwn && <Badge tone="info">Bạn</Badge>}
          <span className="text-label-md font-semibold text-primary-text">
            {message.sender.fullName}
          </span>
          {sentTime && (
            <time
              dateTime={message.createdAt}
              className="text-label-sm text-secondary-text"
            >
              {sentTime}
            </time>
          )}
        </div>

        <div
          className={`max-w-full rounded-lg border px-3.5 py-2.5 ${
            isOwn
              ? "border-primary-fixed bg-primary-subtle text-primary-text"
              : "border-border bg-surface-container-low text-primary-text"
          }`}
        >
          <p className="whitespace-pre-wrap break-words text-body-md [overflow-wrap:anywhere]">
            {message.content}
          </p>
        </div>
      </div>
    </div>
  );
}
