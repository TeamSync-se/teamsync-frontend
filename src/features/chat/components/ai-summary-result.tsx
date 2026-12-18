"use client";

import { ArrowLeft, Info, RotateCcw, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatSummaryTime } from "@/features/chat/format";
import type { ConversationSummary, SummaryTopic } from "@/features/chat/types";

type AiSummaryResultProps = {
  topic: SummaryTopic;
  result: ConversationSummary;
  onResummarize: () => void;
  onClose: () => void;
};

function topicLabel(topic: SummaryTopic): string {
  return topic.sourceType === "GROUP_CHAT" ? "Kênh tin nhắn nhóm" : `Chủ đề: ${topic.title}`;
}

/** Thẻ kết quả theo prototype 3.3. `summary` là văn bản thuần: không render HTML hay Markdown. */
export function AiSummaryResult({ topic, result, onResummarize, onClose }: AiSummaryResultProps) {
  return (
    <article
      aria-label="Tóm tắt cuộc thảo luận"
      className="flex flex-col gap-3 rounded-lg border border-border border-l-4 border-l-primary-container bg-surface p-4"
    >
      <header className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="flex items-center gap-2 text-headline-sm text-primary-text">
          <Sparkles className="size-4 text-primary-container" aria-hidden="true" />
          Tóm tắt cuộc thảo luận
        </h3>
        <Badge tone="info">TeamSync AI</Badge>
      </header>

      <p className="w-fit max-w-full break-words rounded-md bg-surface-container-low px-2 py-0.5 text-label-sm text-secondary-text">
        {topicLabel(topic)}
      </p>

      <p className="whitespace-pre-wrap break-words rounded-md bg-surface-container-low p-3 text-body-md text-primary-text">
        {result.summary}
      </p>

      <p className="text-label-sm text-secondary-text">
        Tóm tắt {result.messageCount} tin nhắn, từ {formatSummaryTime(result.fromMessageAt)} đến{" "}
        {formatSummaryTime(result.toMessageAt)}
      </p>

      <p className="flex items-start gap-2 rounded-md border border-border bg-background p-2 text-label-sm text-secondary-text">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>{result.disclaimer}</span>
      </p>

      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onResummarize}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Tóm tắt lại
        </Button>
        <Button variant="secondary" onClick={onClose}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Quay lại thảo luận
        </Button>
      </div>
    </article>
  );
}
