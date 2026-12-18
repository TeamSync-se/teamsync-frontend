"use client";

import { Sparkles, X } from "lucide-react";
import { useRef, useState } from "react";
import { useConversationSummary } from "@/features/chat/hooks";
import { buildSummaryFrom, DEFAULT_SUMMARY_SCOPE } from "@/features/chat/summary-scope";
import type { SummarySource, SummaryTopic } from "@/features/chat/types";
import { ApiError } from "@/lib/api-client";
import { AiSummaryError } from "./ai-summary-error";
import { AiSummaryResult } from "./ai-summary-result";
import { AiSummaryScopeForm } from "./ai-summary-scope-form";

type AiSummaryPanelProps = {
  id: string;
  groupId: string;
  topic: SummaryTopic;
  onClose: () => void;
  /** Báo khung có đang hiện kết quả không, để nút ở đầu màn đổi thành "Đã tóm tắt". */
  onResultChange: (hasResult: boolean) => void;
  /** `404`: nhóm, tài nguyên hoặc nhiệm vụ không còn; màn đang mở tự tải lại dữ liệu. */
  onNotFound: () => void;
};

function toSummarySource(topic: SummaryTopic): SummarySource {
  if (topic.sourceType === "GROUP_CHAT") return { sourceType: "GROUP_CHAT" };
  return { sourceType: "THREAD", targetType: topic.targetType, targetId: topic.targetId };
}

/**
 * Khung AI tóm tắt dùng chung cho màn nhắn tin nhóm và khung thread. Từ `lg` là cột bên phải,
 * dưới `lg` phủ lên khung tin nhắn. Gỡ khung (đóng, đổi thread) là mất bản tóm tắt.
 */
export function AiSummaryPanel({
  id,
  groupId,
  topic,
  onClose,
  onResultChange,
  onNotFound,
}: AiSummaryPanelProps) {
  const [scope, setScope] = useState(DEFAULT_SUMMARY_SCOPE);
  const summarize = useConversationSummary(groupId);
  // `isPending` chỉ đổi sau khi render lại; ref chặn bấm đúp gửi hai yêu cầu.
  const inFlightRef = useRef(false);

  function handleSummarize() {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    onResultChange(false);
    summarize.mutate(
      { ...toSummarySource(topic), limit: scope.limit, from: buildSummaryFrom(scope.range) },
      {
        onSuccess: () => onResultChange(true),
        onError: (error) => {
          if (error instanceof ApiError && error.status === 404) onNotFound();
        },
        onSettled: () => {
          inFlightRef.current = false;
        },
      },
    );
  }

  const isNotFound = summarize.error instanceof ApiError && summarize.error.status === 404;

  return (
    <aside
      id={id}
      aria-label="AI tóm tắt trao đổi"
      className="absolute inset-0 z-10 flex flex-col bg-surface lg:static lg:z-auto lg:w-96 lg:shrink-0 lg:border-l lg:border-border"
    >
      <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <h2 className="flex items-center gap-2 text-headline-sm text-primary-text">
          <Sparkles className="size-4 text-primary-container" aria-hidden="true" />
          AI tóm tắt trao đổi
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng khung tóm tắt"
          className="flex size-8 items-center justify-center rounded-md text-secondary-text hover:bg-background hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <AiSummaryScopeForm
          scope={scope}
          isSummarizing={summarize.isPending}
          onScopeChange={setScope}
          onSubmit={handleSummarize}
        />

        <div aria-live="polite" className="flex flex-col">
          {summarize.isPending && (
            <div role="status" aria-label="Đang tóm tắt" className="flex flex-col gap-3">
              <div className="h-5 w-1/2 animate-pulse rounded-md bg-surface-container-low" />
              <div className="h-28 animate-pulse rounded-lg bg-surface-container-low" />
              <div className="h-10 animate-pulse rounded-md bg-surface-container-low" />
            </div>
          )}

          {summarize.isSuccess && (
            <AiSummaryResult
              topic={topic}
              result={summarize.data}
              onResummarize={handleSummarize}
              onClose={onClose}
            />
          )}

          {summarize.isError && !isNotFound && (
            <AiSummaryError error={summarize.error} onRetry={handleSummarize} />
          )}

          {summarize.isIdle && (
            <p className="text-body-md text-secondary-text">
              Chọn phạm vi rồi bấm &quot;Tóm tắt&quot; để AI tóm tắt nội dung trao đổi.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
