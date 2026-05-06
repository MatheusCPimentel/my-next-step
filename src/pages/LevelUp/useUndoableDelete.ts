import { useEffect, useRef, type Dispatch, type SetStateAction } from "react";
import { toast } from "sonner";

interface UseUndoableDeleteParams<T extends { id: string }> {
  items: T[];
  setItems: Dispatch<SetStateAction<T[]>>;
  toastMessage: string;
  undoLabel: string;
  timeoutMs?: number;
}

interface PendingDeletion<T> {
  id: string;
  item: T;
  originalIndex: number;
  timeoutId: ReturnType<typeof setTimeout>;
  toastId: string | number;
}

export function useUndoableDelete<T extends { id: string }>({
  items,
  setItems,
  toastMessage,
  undoLabel,
  timeoutMs = 5000,
}: UseUndoableDeleteParams<T>): {
  remove: (id: string) => void;
} {
  const pendingRef = useRef<PendingDeletion<T> | null>(null);

  const commit = () => {
    const pending = pendingRef.current;
    if (!pending) return;
    clearTimeout(pending.timeoutId);
    toast.dismiss(pending.toastId);
    pendingRef.current = null;
  };

  const undo = (id: string) => {
    const pending = pendingRef.current;
    if (!pending || pending.id !== id) return;
    clearTimeout(pending.timeoutId);
    toast.dismiss(pending.toastId);
    setItems((prev) => {
      const next = [...prev];
      next.splice(pending.originalIndex, 0, pending.item);
      return next;
    });
    pendingRef.current = null;
  };

  const remove = (id: string) => {
    if (pendingRef.current) {
      commit();
    }
    const originalIndex = items.findIndex((item) => item.id === id);
    if (originalIndex === -1) return;
    const item = items[originalIndex];
    setItems((prev) => prev.filter((it) => it.id !== id));
    const toastId = toast(toastMessage, {
      action: {
        label: undoLabel,
        onClick: () => undo(id),
      },
    });
    const timeoutId = setTimeout(() => commit(), timeoutMs);
    pendingRef.current = {
      id,
      item,
      originalIndex,
      timeoutId,
      toastId,
    };
  };

  useEffect(() => {
    return () => {
      if (pendingRef.current) {
        clearTimeout(pendingRef.current.timeoutId);
      }
    };
  }, []);

  return { remove };
}
