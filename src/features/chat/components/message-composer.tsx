"use client";

import { SendHorizontal } from "lucide-react";
import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";

const MAX_CONTENT_LENGTH = 2000;

type MessageComposerProps = {
  isSending: boolean;
  onSend: (content: string) => Promise<void>;
};

export function MessageComposer({ isSending, onSend }: MessageComposerProps) {
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);

  // `isSending` chỉ đổi sau khi render lại; ref chặn hai lần Enter liên tiếp.
  const sendingRef = useRef(false);

  const trimmed = content.trim();
  const isEmpty = trimmed.length === 0;

  async function submitMessage() {
    if (sendingRef.current || isEmpty) return;
    if (trimmed.length > MAX_CONTENT_LENGTH) {
      setError(`Tin nhắn không được dài quá ${MAX_CONTENT_LENGTH} ký tự`);
      return;
    }

    setError(null);
    sendingRef.current = true;
    try {
      await onSend(trimmed);
      setContent("");
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return;
      if (err instanceof ApiError && err.code === "VALIDATION_ERROR") {
        const contentError = err.fieldErrors.find((item) => item.field === "content");
        setError(contentError ? contentError.message : err.message);
        return;
      }
      setError(errorMessage(err));
    } finally {
      sendingRef.current = false;
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitMessage();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submitMessage();
    }
  }

  function handleChange(value: string) {
    setContent(value);
    if (error && value.trim().length <= MAX_CONTENT_LENGTH) {
      setError(null);
    }
  }

  const errorId = error ? "chat-composer-error" : undefined;

  return (
    <form onSubmit={handleSubmit} className="border-t border-border bg-surface p-3 md:p-4">
      <div className="flex items-end gap-2">
        <textarea
          aria-label="Nội dung tin nhắn"
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          rows={2}
          value={content}
          readOnly={isSending}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Nhập tin nhắn gửi đến nhóm..."
          className={`min-w-0 flex-1 resize-none rounded-md border bg-surface px-3 py-2 text-body-md text-primary-text placeholder:text-secondary-text focus:outline-none focus:ring-2 focus:ring-primary-container/30 ${
            error ? "border-error" : "border-border focus:border-primary-container"
          }`}
        />
        <Button type="submit" disabled={isSending || isEmpty} className="shrink-0">
          <SendHorizontal className="size-4" aria-hidden="true" />
          <span>Gửi</span>
        </Button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-label-sm text-error">
          {error}
        </p>
      )}
    </form>
  );
}
