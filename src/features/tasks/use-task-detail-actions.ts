"use client";

import { useEffect, useRef, useState } from "react";
import type { ReassignTaskEditorState } from "@/features/tasks/use-reassign-task-editor";
import type { TaskStatusEditorState } from "@/features/tasks/use-task-status-editor";

/**
 * Phối hợp cụm nút chung "Đặt lại" / "Lưu thay đổi" ở cuối thẻ chi tiết nhiệm vụ 6.2
 * cho cả phần phân công lại (FE #18) và phần trạng thái (FE #19).
 */
export function useTaskDetailActions(
  assigneeEditor: ReassignTaskEditorState,
  statusEditor: TaskStatusEditorState,
) {
  const mountedRef = useRef(true);
  const coordinatingRef = useRef(false);
  const [isCoordinating, setIsCoordinating] = useState(false);
  const [combinedNotice, setCombinedNotice] = useState<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const hasAnyEditableSection =
    assigneeEditor.canRenderEditor || statusEditor.canRenderEditor;
  const isSaving =
    isCoordinating || assigneeEditor.pending || statusEditor.pending;
  const canReset =
    (assigneeEditor.canReset || statusEditor.canReset) && !isSaving;
  const hasSaveableAssignee =
    assigneeEditor.canRenderEditor && assigneeEditor.canSave;
  const hasSaveableStatus =
    statusEditor.canRenderEditor && statusEditor.canSave;
  const canSave = (hasSaveableAssignee || hasSaveableStatus) && !isSaving;

  const hasActiveDraftOrError =
    assigneeEditor.changed ||
    statusEditor.changed ||
    Boolean(assigneeEditor.errorState) ||
    Boolean(statusEditor.errorState);
  const visibleCombinedNotice = hasActiveDraftOrError ? null : combinedNotice;

  const handleResetAll = () => {
    if (!canReset) return;
    setCombinedNotice(null);
    if (assigneeEditor.canReset) {
      assigneeEditor.handleReset();
    }
    if (statusEditor.canReset) {
      statusEditor.handleReset();
    }
  };

  const handleSaveAll = async () => {
    if (coordinatingRef.current || !canSave) return;
    const runAssignee = hasSaveableAssignee;
    const runStatus = hasSaveableStatus;
    if (!runAssignee && !runStatus) return;

    coordinatingRef.current = true;
    setIsCoordinating(true);
    setCombinedNotice(null);
    try {
      const assigneeOutcome = runAssignee
        ? await assigneeEditor.handleSave()
        : "unchanged";
      if (
        !mountedRef.current ||
        assigneeOutcome === "unauthorized" ||
        assigneeOutcome === "not-found"
      ) {
        return;
      }

      const statusOutcome = runStatus
        ? await statusEditor.handleSave()
        : "unchanged";
      if (!mountedRef.current || statusOutcome === "unauthorized") return;

      if (
        runAssignee &&
        runStatus &&
        assigneeOutcome === "saved" &&
        statusOutcome === "saved"
      ) {
        assigneeEditor.clearSavedNotice();
        statusEditor.clearSavedNotice();
        setCombinedNotice("Đã lưu thay đổi.");
      }
    } finally {
      coordinatingRef.current = false;
      if (mountedRef.current) setIsCoordinating(false);
    }
  };

  return {
    hasAnyEditableSection,
    isSaving,
    canReset,
    canSave,
    combinedNotice: visibleCombinedNotice,
    handleResetAll,
    handleSaveAll,
  };
}
