import { GripVertical } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CategoryCard } from "@/pages/LevelUp/components/CategoryCard";
import type {
  WeakPoint,
  WeakPointCategory,
} from "@/pages/LevelUp/types";

export interface SortableCategoryCardProps {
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

export function SortableCategoryCard({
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
