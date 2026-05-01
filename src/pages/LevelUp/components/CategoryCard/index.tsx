import { useRef, useState, type ReactNode } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useT } from "@/i18n/hooks";
import type { WeakPoint, WeakPointCategory } from "@/pages/LevelUp/types";
import { WeakPointItem } from "@/pages/LevelUp/components/WeakPointItem";
import { ColorPicker } from "@/pages/LevelUp/components/ColorPicker";
import { AddQuestionForm } from "@/pages/LevelUp/components/AddQuestionForm";
import { COLOR_DOT } from "@/pages/LevelUp/components/_shared/colorMap";
import { INITIAL_CATEGORIES } from "@/pages/LevelUp/mockData";

const SEED_NAMES_BY_ID = new Map(INITIAL_CATEGORIES.map((c) => [c.id, c.name]));

interface CategoryCardProps {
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
  isEditMode?: boolean;
  dragHandle?: ReactNode;
  onRenameCategory?: (id: string, name: string) => void;
  onChangeCategoryColor?: (
    id: string,
    color: WeakPointCategory["color"],
  ) => void;
  onDeleteCategory?: (category: WeakPointCategory) => void;
  disableScrollIntoView?: boolean;
  isAddingQuestion: boolean;
  onStartAddQuestion: (categoryId: string) => void;
  onCancelAddQuestion: () => void;
  onSaveNewQuestion: (
    categoryId: string,
    question: string,
    answer: string,
  ) => void;
}

export function CategoryCard({
  category,
  weakPoints,
  expanded,
  onToggle,
  editingId,
  pendingDeletionId,
  onToggleMastered,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onRemove,
  isEditMode = false,
  dragHandle,
  onRenameCategory,
  onChangeCategoryColor,
  onDeleteCategory,
  disableScrollIntoView = false,
  isAddingQuestion,
  onStartAddQuestion,
  onCancelAddQuestion,
  onSaveNewQuestion,
}: CategoryCardProps) {
  const { t } = useT("levelUp");
  const cardRef = useRef<HTMLDivElement>(null);
  const seedName = SEED_NAMES_BY_ID.get(category.id);
  const isUserRenamed = seedName !== undefined && category.name !== seedName;
  const categoryName = isUserRenamed
    ? category.name
    : t(`categories.${category.id}`, { defaultValue: category.name });
  const [draft, setDraft] = useState(categoryName);
  const [lastSyncedName, setLastSyncedName] = useState(categoryName);
  if (categoryName !== lastSyncedName) {
    setLastSyncedName(categoryName);
    setDraft(categoryName);
  }

  if (isEditMode) {
    return (
      <div className="bg-surface rounded-lg p-3 md:p-4 flex items-center gap-2 md:gap-3 min-w-0">
        {dragHandle}
        <ColorPicker
          value={category.color}
          onChange={(color) => onChangeCategoryColor?.(category.id, color)}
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
              onRenameCategory?.(category.id, trimmed);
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
          onClick={() => onDeleteCategory?.(category)}
          className="shrink-0 text-muted hover:text-red-500 transition-colors"
        >
          <Trash2 size={16} />
        </button>
      </div>
    );
  }

  return (
    <div ref={cardRef} className="bg-surface rounded-lg overflow-hidden">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => onToggle(category.id)}
        className="w-full flex items-center gap-3 p-4 hover:bg-overlay/40 transition-colors"
      >
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${COLOR_DOT[category.color]}`}
        />
        <span className="text-sm font-medium text-primary">{categoryName}</span>
        <span className="text-xs text-muted bg-overlay px-2 py-0.5 rounded-full">
          {weakPoints.length}
        </span>
        <ChevronDown
          size={16}
          className={`ml-auto text-muted transition-transform duration-200 ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: { duration: 0.22, ease: [0.4, 0, 0.2, 1] },
              opacity: { duration: 0.18, ease: [0.4, 0, 0.2, 1] },
            }}
            style={{ overflow: "hidden" }}
            onAnimationComplete={() => {
              if (expanded && !disableScrollIntoView) {
                cardRef.current?.scrollIntoView?.({
                  behavior: "smooth",
                  block: "center",
                });
              }
            }}
          >
            <div className="flex flex-col">
              <AnimatePresence initial={false}>
                {weakPoints.map((wp) => (
                  <motion.div
                    key={wp.id}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{
                      height: { duration: 0.22, ease: [0.4, 0, 0.2, 1] },
                      opacity: { duration: 0.18, ease: [0.4, 0, 0.2, 1] },
                    }}
                    style={{ overflow: "hidden" }}
                    className="border-t border-border"
                  >
                    <WeakPointItem
                      weakPoint={wp}
                      isEditing={editingId === wp.id}
                      isRemoving={pendingDeletionId === wp.id}
                      onToggleMastered={onToggleMastered}
                      onStartEdit={onStartEdit}
                      onCancelEdit={onCancelEdit}
                      onSaveEdit={onSaveEdit}
                      onRemove={onRemove}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
              {!isEditMode &&
                (isAddingQuestion ? (
                  <AddQuestionForm
                    onSave={(q, a) => onSaveNewQuestion(category.id, q, a)}
                    onCancel={onCancelAddQuestion}
                  />
                ) : (
                  <div className="px-4 py-3 border-t border-border">
                    <button
                      type="button"
                      onClick={() => onStartAddQuestion(category.id)}
                      className="self-start inline-flex items-center gap-2 text-sm text-secondary hover:text-primary transition-colors"
                    >
                      <Plus size={14} />
                      <span>{t("addQuestion.button")}</span>
                    </button>
                  </div>
                ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
