import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { GripVertical, Plus, Send, TriangleAlert } from "lucide-react";
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { SectionLabel } from "@/components/SectionLabel";
import { Button } from "@/components/ui/button";
import { AlertModal } from "@/components/AlertModal";
import { genId } from "@/lib/utils";
import { useT } from "@/i18n/hooks";
import {
  INITIAL_CATEGORIES,
  INITIAL_WEAK_POINTS,
} from "@/pages/LevelUp/mockData";
import {
  MANUAL_SOURCE,
  type WeakPoint,
  type WeakPointCategory,
} from "@/pages/LevelUp/types";
import { StatCard } from "@/pages/LevelUp/components/StatCard";
import { CategoryCard } from "@/pages/LevelUp/components/CategoryCard";
import { ColorPicker } from "@/pages/LevelUp/components/ColorPicker";

interface SortableCategoryCardProps {
  category: WeakPointCategory;
  weakPoints: WeakPoint[];
  expanded: boolean;
  onToggle: (id: string) => void;
  editingId: string | null;
  pendingDeletionId: string | null;
  onToggleMastered: (id: string) => void;
  onStartEdit: (id: string) => void;
  onCancelEdit: () => void;
  onSaveEdit: (id: string, question: string, answer: string) => void;
  onRemove: (id: string) => void;
  onRenameCategory: (id: string, name: string) => void;
  onChangeCategoryColor: (
    id: string,
    color: WeakPointCategory["color"],
  ) => void;
  onDeleteCategory: (category: WeakPointCategory) => void;
  dragHandleAriaLabel: string;
  isAddingQuestion: boolean;
  onStartAddQuestion: (categoryId: string) => void;
  onCancelAddQuestion: () => void;
  onSaveNewQuestion: (
    categoryId: string,
    question: string,
    answer: string,
  ) => void;
}

function SortableCategoryCard({
  category,
  dragHandleAriaLabel,
  ...rest
}: SortableCategoryCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: category.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <CategoryCard
        category={category}
        {...rest}
        isEditMode
        dragHandle={
          <button
            type="button"
            aria-label={dragHandleAriaLabel}
            className="text-muted hover:text-primary touch-none cursor-grab active:cursor-grabbing transition-colors"
            {...attributes}
            {...listeners}
          >
            <GripVertical size={16} />
          </button>
        }
      />
    </div>
  );
}

export function LevelUp() {
  const { t } = useT("levelUp");
  const [categories, setCategories] =
    useState<WeakPointCategory[]>(INITIAL_CATEGORIES);
  const [weakPoints, setWeakPoints] =
    useState<WeakPoint[]>(INITIAL_WEAK_POINTS);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const pendingDeletionRef = useRef<{
    id: string;
    weakPoint: WeakPoint;
    originalIndex: number;
    timeoutId: ReturnType<typeof setTimeout>;
    toastId: string | number;
  } | null>(null);

  const [isEditMode, setIsEditMode] = useState(false);
  const [expandedSnapshot, setExpandedSnapshot] = useState<Set<string> | null>(
    null,
  );

  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryColor, setNewCategoryColor] =
    useState<WeakPointCategory["color"]>("coral");

  const [pendingDeleteCategory, setPendingDeleteCategory] =
    useState<WeakPointCategory | null>(null);

  const [addingToCategoryId, setAddingToCategoryId] = useState<string | null>(
    null,
  );

  const [suppressScroll, setSuppressScroll] = useState(false);
  const suppressScrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const clearSuppressScroll = () => {
    if (suppressScrollTimeoutRef.current !== null) {
      clearTimeout(suppressScrollTimeoutRef.current);
      suppressScrollTimeoutRef.current = null;
    }
    setSuppressScroll(false);
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
  );

  const masteredCount = weakPoints.filter((wp) => wp.mastered).length;
  const openCount = weakPoints.length - masteredCount;
  const manuallyAddedCount = weakPoints.filter(
    (wp) => wp.sourceJob === MANUAL_SOURCE,
  ).length;

  const toggleExpand = (id: string) => {
    clearSuppressScroll();
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleMastered = (id: string) => {
    setWeakPoints((prev) =>
      prev.map((wp) => (wp.id === id ? { ...wp, mastered: !wp.mastered } : wp)),
    );
  };

  const startEdit = (id: string) => {
    setEditingId(id);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = (id: string, question: string, answer: string) => {
    setWeakPoints((prev) =>
      prev.map((wp) => (wp.id === id ? { ...wp, question, answer } : wp)),
    );
    setEditingId(null);
  };

  const commitPendingDeletion = () => {
    const pending = pendingDeletionRef.current;
    if (!pending) return;
    clearTimeout(pending.timeoutId);
    toast.dismiss(pending.toastId);
    pendingDeletionRef.current = null;
  };

  const undoDeletion = (id: string) => {
    const pending = pendingDeletionRef.current;
    if (!pending || pending.id !== id) return;
    clearTimeout(pending.timeoutId);
    toast.dismiss(pending.toastId);
    setWeakPoints((prev) => {
      const next = [...prev];
      next.splice(pending.originalIndex, 0, pending.weakPoint);
      return next;
    });
    pendingDeletionRef.current = null;
  };

  const removeItem = (id: string) => {
    if (pendingDeletionRef.current) {
      commitPendingDeletion();
    }
    const originalIndex = weakPoints.findIndex((wp) => wp.id === id);
    if (originalIndex === -1) return;
    const weakPoint = weakPoints[originalIndex];
    setWeakPoints((prev) => prev.filter((wp) => wp.id !== id));
    const toastId = toast(t("weakPoint.removedToast"), {
      action: {
        label: t("weakPoint.undo"),
        onClick: () => undoDeletion(id),
      },
    });
    const timeoutId = setTimeout(() => commitPendingDeletion(), 5000);
    pendingDeletionRef.current = {
      id,
      weakPoint,
      originalIndex,
      timeoutId,
      toastId,
    };
  };

  useEffect(() => {
    return () => {
      if (pendingDeletionRef.current) {
        clearTimeout(pendingDeletionRef.current.timeoutId);
      }
    };
  }, []);

  const handleStartAddQuestion = (categoryId: string) => {
    setAddingToCategoryId(categoryId);
    setExpanded((prev) => {
      if (prev.has(categoryId)) return prev;
      const next = new Set(prev);
      next.add(categoryId);
      return next;
    });
  };

  const handleCancelAddQuestion = () => {
    setAddingToCategoryId(null);
  };

  const handleSaveNewQuestion = (
    categoryId: string,
    question: string,
    answer: string,
  ) => {
    setWeakPoints((prev) => [
      ...prev,
      {
        id: genId(),
        categoryId,
        question,
        answer,
        sourceJob: MANUAL_SOURCE,
        mastered: false,
      },
    ]);
    setAddingToCategoryId(null);
  };

  const handleToggleEditMode = () => {
    if (isEditMode) {
      setIsEditMode(false);
      if (expandedSnapshot) {
        const snap = expandedSnapshot;
        setExpandedSnapshot(null);
        if (suppressScrollTimeoutRef.current !== null) {
          clearTimeout(suppressScrollTimeoutRef.current);
        }
        setSuppressScroll(true);
        requestAnimationFrame(() => setExpanded(snap));
        suppressScrollTimeoutRef.current = setTimeout(() => {
          setSuppressScroll(false);
          suppressScrollTimeoutRef.current = null;
        }, 500);
      }
      setAddingCategory(false);
      setNewCategoryName("");
    } else {
      setExpandedSnapshot(expanded);
      setExpanded(new Set());
      setAddingCategory(false);
      setNewCategoryName("");
      setAddingToCategoryId(null);
      if (expanded.size > 0) {
        setTimeout(() => setIsEditMode(true), 240);
      } else {
        setIsEditMode(true);
      }
    }
  };

  const handleRenameCategory = (id: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, name: trimmed } : c)),
    );
  };

  const handleChangeCategoryColor = (
    id: string,
    color: WeakPointCategory["color"],
  ) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, color } : c)),
    );
  };

  const handleDeleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setWeakPoints((prev) => prev.filter((wp) => wp.categoryId !== id));
    setExpanded((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleAddCategory = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setAddingCategory(false);
      setNewCategoryName("");
      return;
    }
    setCategories((prev) => [
      { id: genId(), name: trimmed, color: newCategoryColor },
      ...prev,
    ]);
    toast.success(t("addCategory.created"));
    setAddingCategory(false);
    setNewCategoryName("");
    setNewCategoryColor("coral");
  };

  const cancelAddCategory = () => {
    setAddingCategory(false);
    setNewCategoryName("");
    setNewCategoryColor("coral");
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setCategories((prev) => {
      const oldIndex = prev.findIndex((c) => c.id === active.id);
      const newIndex = prev.findIndex((c) => c.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  const sharedCardProps = {
    editingId,
    pendingDeletionId: null as string | null,
    onToggleMastered: toggleMastered,
    onStartEdit: startEdit,
    onCancelEdit: cancelEdit,
    onSaveEdit: saveEdit,
    onRemove: removeItem,
    onStartAddQuestion: handleStartAddQuestion,
    onCancelAddQuestion: handleCancelAddQuestion,
    onSaveNewQuestion: handleSaveNewQuestion,
  };

  return (
    <div className="max-w-3xl mx-auto pb-10 flex flex-col gap-8">
      <div>
        <h1 className="text-primary text-2xl md:text-3xl lg:text-4xl">
          {t("page.title")}
        </h1>
        <p className="text-secondary mt-1">{t("page.subtitle")}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label={t("stats.openPoints")}
          value={openCount}
          valueClass="text-purple-mid"
        />
        <StatCard
          label={t("stats.mastered")}
          value={masteredCount}
          valueClass="text-teal"
        />
        <StatCard
          label={t("stats.fromRejections")}
          value={weakPoints.length - manuallyAddedCount}
          valueClass="text-primary"
        />
        <StatCard
          label={t("stats.addedManually")}
          value={manuallyAddedCount}
          valueClass="text-primary"
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <SectionLabel>{t("toReview")}</SectionLabel>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={handleToggleEditMode}>
              <span className="md:hidden">
                {isEditMode
                  ? t("editCategories.exitShort")
                  : t("editCategories.enterShort")}
              </span>
              <span className="hidden md:inline">
                {isEditMode
                  ? t("editCategories.exit")
                  : t("editCategories.enter")}
              </span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setAddingCategory(true)}
            >
              <Plus size={14} />
              <span className="md:hidden">{t("addCategory.buttonShort")}</span>
              <span className="hidden md:inline">
                {t("addCategory.button")}
              </span>
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {addingCategory && (
            <div className="bg-surface rounded-lg p-3 md:p-4 flex items-center gap-2 md:gap-3 min-w-0">
              <ColorPicker
                value={newCategoryColor}
                onChange={setNewCategoryColor}
                ariaLabel={t("editCategory.colorAria")}
              />
              <input
                autoFocus
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCategory();
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    cancelAddCategory();
                  }
                }}
                onBlur={() => {
                  if (!newCategoryName.trim()) {
                    cancelAddCategory();
                  }
                }}
                placeholder={t("addCategory.placeholder")}
                aria-label={t("editCategory.nameAria")}
                className="flex-1 min-w-0 bg-transparent outline-none text-sm text-primary border-b border-border-hover focus:border-purple px-0 py-1 placeholder:text-muted"
              />
              <button
                type="button"
                aria-label={t("addCategory.submitAria")}
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleAddCategory}
                disabled={!newCategoryName.trim()}
                className="shrink-0 flex items-center justify-center w-8 h-8 rounded text-muted hover:text-primary hover:bg-overlay disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <Send size={14} />
              </button>
            </div>
          )}

          {isEditMode ? (
            <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
              <SortableContext
                items={categories.map((c) => c.id)}
                strategy={verticalListSortingStrategy}
              >
                {categories.map((category) => (
                  <SortableCategoryCard
                    key={category.id}
                    category={category}
                    weakPoints={weakPoints.filter(
                      (wp) => wp.categoryId === category.id,
                    )}
                    expanded={expanded.has(category.id)}
                    onToggle={toggleExpand}
                    {...sharedCardProps}
                    isAddingQuestion={addingToCategoryId === category.id}
                    onRenameCategory={handleRenameCategory}
                    onChangeCategoryColor={handleChangeCategoryColor}
                    onDeleteCategory={(c) => setPendingDeleteCategory(c)}
                    dragHandleAriaLabel={t("editCategory.dragHandleAria")}
                  />
                ))}
              </SortableContext>
            </DndContext>
          ) : (
            categories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                weakPoints={weakPoints.filter(
                  (wp) => wp.categoryId === category.id,
                )}
                expanded={expanded.has(category.id)}
                onToggle={toggleExpand}
                disableScrollIntoView={suppressScroll}
                {...sharedCardProps}
                isAddingQuestion={addingToCategoryId === category.id}
              />
            ))
          )}
        </div>
      </div>

      {pendingDeleteCategory && (
        <AlertModal
          icon={<TriangleAlert size={32} className="text-amber" />}
          title={t("deleteCategory.title", {
            name: pendingDeleteCategory.name,
          })}
          description={t("deleteCategory.description")}
          primaryButtonText={t("deleteCategory.confirm")}
          primaryButtonVariant="destructive"
          secondaryButtonText={t("deleteCategory.cancel")}
          onConfirm={() => {
            handleDeleteCategory(pendingDeleteCategory.id);
            toast.success(t("deleteCategory.deleted"));
            setPendingDeleteCategory(null);
          }}
          onCancel={() => setPendingDeleteCategory(null)}
        />
      )}
    </div>
  );
}
