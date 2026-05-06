import { GripVertical } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CategoryEditCard } from "@/pages/LevelUp/components/CategoryEditCard";
import type { WeakPointCategory } from "@/pages/LevelUp/types";

export interface SortableCategoryCardProps {
  category: WeakPointCategory;
  dragHandleAriaLabel: string;
  onRenameCategory: (id: string, name: string) => void;
  onChangeCategoryColor: (
    id: string,
    color: WeakPointCategory["color"],
  ) => void;
  onDeleteCategory: (category: WeakPointCategory) => void;
}

export function SortableCategoryCard({
  category,
  dragHandleAriaLabel,
  onRenameCategory,
  onChangeCategoryColor,
  onDeleteCategory,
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
      <CategoryEditCard
        category={category}
        onRenameCategory={onRenameCategory}
        onChangeCategoryColor={onChangeCategoryColor}
        onDeleteCategory={onDeleteCategory}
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
