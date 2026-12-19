"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Message } from "@/features/chat/types";

const NEAR_BOTTOM_THRESHOLD_PX = 80;

function isNearBottom(el: HTMLElement): boolean {
  return el.scrollHeight - el.scrollTop - el.clientHeight <= NEAR_BOTTOM_THRESHOLD_PX;
}

type UseChatScrollOptions = {
  messages: readonly Message[];
  currentUserId: number;
  isLoading: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  isFetchNextPageError: boolean;
  onLoadMore: () => void;
  scrollToBottomSignal: number;
};

export function useChatScroll({
  messages, currentUserId, isLoading, isFetchingNextPage, hasNextPage,
  isFetchNextPageError, onLoadMore, scrollToBottomSignal,
}: UseChatScrollOptions) {
  const [showNewMessageButton, setShowNewMessageButton] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const didInitialScrollRef = useRef(false);
  const wasNearBottomRef = useRef(true);
  const lastScrollSignalRef = useRef(scrollToBottomSignal);
  const prevScrollRef = useRef<{ scrollHeight: number; scrollTop: number } | null>(null);
  const prevMessageCountRef = useRef(0);
  const prevLastMessageIdRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;

    const lastMessage = messages[messages.length - 1];
    const lastMessageId = lastMessage?.id ?? null;

    if (!isLoading && messages.length > 0 && !didInitialScrollRef.current) {
      el.scrollTop = el.scrollHeight;
      didInitialScrollRef.current = true;
      wasNearBottomRef.current = true;
      prevMessageCountRef.current = messages.length;
      prevLastMessageIdRef.current = lastMessageId;
      return;
    }

    if (prevScrollRef.current !== null && !isFetchingNextPage) {
      const { scrollHeight, scrollTop } = prevScrollRef.current;
      el.scrollTop = scrollTop + (el.scrollHeight - scrollHeight);
      prevScrollRef.current = null;
      wasNearBottomRef.current = isNearBottom(el);
    }

    if (scrollToBottomSignal !== lastScrollSignalRef.current) {
      lastScrollSignalRef.current = scrollToBottomSignal;
      el.scrollTop = el.scrollHeight;
      wasNearBottomRef.current = true;
      setShowNewMessageButton(false);
    } else if (
      didInitialScrollRef.current &&
      messages.length > prevMessageCountRef.current &&
      lastMessage &&
      lastMessage.id !== prevLastMessageIdRef.current &&
      lastMessage.sender.id !== currentUserId
    ) {
      if (wasNearBottomRef.current) {
        el.scrollTop = el.scrollHeight;
        wasNearBottomRef.current = true;
      } else {
        setShowNewMessageButton(true);
      }
    }

    prevMessageCountRef.current = messages.length;
    prevLastMessageIdRef.current = lastMessageId;
  }, [currentUserId, isLoading, isFetchingNextPage, messages, scrollToBottomSignal]);

  // Khung danh sách đổi kích thước (mở khung AI tóm tắt, ô nhập cao lên, đổi cỡ cửa sổ) mà
  // `scrollTop` giữ nguyên nên lệch khỏi đáy; trước đó đang ở đáy thì cuộn lại xuống đáy.
  // Danh sách chỉ được render khi đã tải xong và có tin nhắn.
  const hasList = !isLoading && messages.length > 0;
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      if (wasNearBottomRef.current) el.scrollTop = el.scrollHeight;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasList]);

  function triggerLoadMore() {
    const el = listRef.current;
    if (el) {
      prevScrollRef.current = { scrollHeight: el.scrollHeight, scrollTop: el.scrollTop };
    }
    onLoadMore();
  }

  function handleScroll() {
    const el = listRef.current;
    if (!el) return;
    const nearBottom = isNearBottom(el);
    wasNearBottomRef.current = nearBottom;
    if (nearBottom && showNewMessageButton) {
      setShowNewMessageButton(false);
    }
    // Người dùng cuộn tiếp trong lúc tải: giữ theo vị trí mới nhất.
    if (prevScrollRef.current) prevScrollRef.current.scrollTop = el.scrollTop;
    if (el.scrollTop <= 24 && hasNextPage && !isFetchingNextPage && !isFetchNextPageError) {
      triggerLoadMore();
    }
  }

  function handleScrollToLatest() {
    const el = listRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
    wasNearBottomRef.current = true;
    setShowNewMessageButton(false);
  }

  return { listRef, showNewMessageButton, triggerLoadMore, handleScroll, handleScrollToLatest };
}
