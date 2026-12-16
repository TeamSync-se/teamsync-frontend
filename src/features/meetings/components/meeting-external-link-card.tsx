"use client";

import {
  Check,
  Copy,
  ExternalLink,
  Info,
  Link2,
  Video,
  VideoOff,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { copyTextSafely } from "@/features/meetings/confirm-hooks";
import { parseSafeExternalLink } from "@/features/meetings/format";

type MeetingExternalLinkCardProps = {
  externalLink: string | null;
};

/** Khối hiển thị liên kết họp trực tuyến với sao chép an toàn và mở tab mới (màn hình 5.5). */
export function MeetingExternalLinkCard({
  externalLink,
}: MeetingExternalLinkCardProps) {
  const safeLink = parseSafeExternalLink(externalLink);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (!safeLink) return;
    if (timerRef.current) clearTimeout(timerRef.current);

    const ok = await copyTextSafely(safeLink.href);
    setCopyStatus(ok ? "copied" : "failed");
    timerRef.current = setTimeout(() => {
      setCopyStatus("idle");
    }, 2500);
  };

  return (
    <Card className="flex min-w-0 flex-col gap-4">
      <div className="flex items-center gap-2">
        <Video
          className="size-5 shrink-0 text-primary-container"
          aria-hidden="true"
        />
        <h2 className="text-headline-sm text-primary-text">
          Liên kết họp trực tuyến
        </h2>
      </div>

      {!safeLink ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-border bg-background px-4 py-6 text-center">
          <VideoOff
            className="size-6 text-secondary-text"
            aria-hidden="true"
          />
          <p className="text-label-md text-primary-text">
            Chưa có liên kết họp
          </p>
          <p className="text-body-md text-secondary-text">
            Người tổ chức chưa thêm đường dẫn phòng họp trực tuyến cho cuộc họp
            này.
          </p>
        </div>
      ) : (
        <>
          <p className="text-body-md text-secondary-text">
            Buổi họp diễn ra qua nền tảng trực tuyến bên ngoài. Sử dụng đường
            dẫn bên dưới để tham gia.
          </p>

          <div className="space-y-1.5">
            <p className="text-label-sm text-secondary-text">
              Đường dẫn cuộc họp
            </p>
            <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-background p-2">
              <div className="flex min-w-0 flex-1 items-center gap-2 px-1">
                <Link2
                  className="size-4 shrink-0 text-secondary-text"
                  aria-hidden="true"
                />
                <span
                  title={safeLink.href}
                  className="truncate text-body-md text-primary-text"
                >
                  {safeLink.href}
                </span>
              </div>
              <Button
                variant="secondary"
                className="h-8 shrink-0 px-3 text-label-sm"
                onClick={() => void handleCopy()}
              >
                {copyStatus === "copied" ? (
                  <>
                    <Check
                      className="size-3.5 text-primary-container"
                      aria-hidden="true"
                    />
                    Đã sao chép
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" aria-hidden="true" />
                    Sao chép
                  </>
                )}
              </Button>
            </div>
            {copyStatus === "failed" ? (
              <p role="alert" className="text-label-sm text-error">
                Không thể sao chép tự động. Vui lòng chọn và sao chép đường dẫn
                thủ công.
              </p>
            ) : null}
          </div>

          <a
            href={safeLink.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary-container px-4 text-label-md text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
          >
            Tham gia cuộc họp
            <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
          </a>

          <div className="flex items-start gap-2 rounded-md border border-border bg-background px-3 py-2.5 text-label-sm text-secondary-text">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              Vui lòng truy cập liên kết đúng giờ để buổi họp diễn ra thuận lợi.
            </span>
          </div>
        </>
      )}
    </Card>
  );
}
