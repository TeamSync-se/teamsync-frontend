import { Fragment } from "react";
import { Badge } from "@/components/ui/badge";
import { formatSummaryTime } from "../format";
import { splitByKeyword } from "../highlight";
import type { Message } from "../types";

type MessageSearchItemProps = {
  message: Message;
  keyword: string;
  isOwn: boolean;
};

/** Một tin nhắn trong kết quả tìm kiếm, phần khớp từ khóa được tô nền. */
export function MessageSearchItem({ message, keyword, isOwn }: MessageSearchItemProps) {
  const sentTime = formatSummaryTime(message.createdAt);

  return (
    <li className="rounded-lg border border-border bg-surface-container-low p-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="min-w-0 text-label-md font-semibold text-primary-text [overflow-wrap:anywhere]">
          {message.sender.fullName}
        </span>
        {isOwn && <Badge tone="info">Bạn</Badge>}
        {sentTime && (
          <time dateTime={message.createdAt} className="text-label-sm text-secondary-text">
            {sentTime}
          </time>
        )}
      </div>
      <p className="mt-1.5 whitespace-pre-wrap text-body-md text-primary-text [overflow-wrap:anywhere]">
        {splitByKeyword(message.content, keyword).map((part, index) =>
          part.isMatch ? (
            <mark key={index} className="rounded-sm bg-tertiary-fixed text-on-tertiary-fixed">
              {part.text}
            </mark>
          ) : (
            <Fragment key={index}>{part.text}</Fragment>
          ),
        )}
      </p>
    </li>
  );
}
