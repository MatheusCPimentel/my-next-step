import { useState, type ReactNode } from "react";
import { Trash2 } from "lucide-react";
import { useT } from "@/i18n/hooks";
import type { WeakPointCategory } from "@/pages/LevelUp/types";
import { ColorPicker } from "@/pages/LevelUp/components/ColorPicker";
import { getCategoryDisplayName } from "@/pages/LevelUp/components/_shared/categoryName";

export interface CategoryEditCardProps {
  category: WeakPointCategory;
  dragHandle?: ReactNode;
  onRenameCategory: (id: string, name: string) => void;
  onChangeCategoryColor: (
    id: string,
    color: WeakPointCategory["color"],
  ) => void;
  onDeleteCategory: (category: WeakPointCategory) => void;
}

export function CategoryEditCard({
  category,
  dragHandle,
  onRenameCategory,
  onChangeCategoryColor,
  onDeleteCategory,
}: CategoryEditCardProps) {
  const { t } = useT("levelUp");
  const categoryName = getCategoryDisplayName(category, t);
  const [draft, setDraft] = useState(categoryName);
  const [lastSyncedName, setLastSyncedName] = useState(categoryName);
  if (categoryName !== lastSyncedName) {
    setLastSyncedName(categoryName);
    setDraft(categoryName);
  }

  return (
    <div className="bg-surface rounded-lg p-3 md:p-4 flex items-center gap-2 md:gap-3 min-w-0">
      {dragHandle}
      <ColorPicker
        value={category.color}
        onChange={(color) => onChangeCategoryColor(category.id, color)}
        ariaLabel={t("editCategory.colorAria")}
      />
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          const trimmed = draft.trim();
          if (!trimmed) {
            setDraft(categoryName);
            return;
          }
          if (trimmed !== categoryName) {
            onRenameCategory(category.id, trimmed);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            e.currentTarget.blur();
          }
        }}
        aria-label={t("editCategory.nameAria")}
        className="flex-1 min-w-0 bg-transparent outline-none text-sm font-medium text-primary border-b border-border-hover focus:border-purple px-0 py-1"
      />
      <button
        type="button"
        aria-label={t("editCategory.deleteAria")}
        onClick={() => onDeleteCategory(category)}
        className="shrink-0 text-muted hover:text-red-500 transition-colors"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
