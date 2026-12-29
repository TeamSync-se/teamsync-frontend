"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const SEARCH_DELAY_MS = 300;

/**
 * Quản lý trạng thái thanh tìm kiếm tin nhắn: mở/đóng, nội dung ô nhập,
 * từ khóa đã áp dụng sau khi ngừng gõ 300ms và trạng thái đang chờ debounce.
 */
export function useMessageSearchState() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [appliedQ, setAppliedQ] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const open = useCallback(() => setIsOpen(true), []);

  const close = useCallback(() => {
    clearTimer();
    setIsOpen(false);
    setSearchInput("");
    setAppliedQ("");
  }, [clearTimer]);

  const changeSearch = useCallback(
    (value: string) => {
      setSearchInput(value);
      clearTimer();
      const trimmed = value.trim();
      if (trimmed === "") {
        setAppliedQ("");
        return;
      }
      if (trimmed === appliedQ) {
        return;
      }
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setAppliedQ(trimmed);
      }, SEARCH_DELAY_MS);
    },
    [appliedQ, clearTimer],
  );

  const trimmedInput = searchInput.trim();
  const isDebouncing = trimmedInput !== "" && trimmedInput !== appliedQ;

  return {
    isOpen,
    searchInput,
    appliedQ,
    isDebouncing,
    open,
    close,
    changeSearch,
  };
}
