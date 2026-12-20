"use client";

import { useCallback, useId, useState } from "react";

/**
 * Trạng thái khung AI tóm tắt, dùng chung cho màn nhắn tin nhóm và khung thread: khung có mở
 * không, có đang hiện kết quả không (nút ở đầu màn đổi thành "Đã tóm tắt"). Đóng khung là bỏ
 * bản tóm tắt, vì bản tóm tắt không được lưu.
 */
export function useAiSummaryState() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasResult, setHasResult] = useState(false);
  const panelId = useId();

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => {
    setIsOpen(false);
    setHasResult(false);
  }, []);

  return { isOpen, hasResult, panelId, open, close, setHasResult };
}
