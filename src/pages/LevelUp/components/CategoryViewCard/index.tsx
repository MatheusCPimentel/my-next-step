import { useRef } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useT } from "@/i18n/hooks";
import type { WeakPoint, WeakPointCategory } from "@/pages/LevelUp/types";
import { WeakPointItem } from "@/pages/LevelUp/components/WeakPointItem";
import { AddQuestionForm } from "@/pages/LevelUp/components/AddQuestionForm";
import { COLOR_DOT } from "@/pages/LevelUp/components/_shared/colorMap";
import { getCategoryDisplayName } from "@/pages/LevelUp/components/_shared/categoryName";

export interface CategoryViewCardProps {
  category: WeakPointCategory;
  weakPoints: WeakPoint[];
  expanded: boolean;
  onToggle: (id: string) => void;
  editingId: string | null;
  onToggleMastered: (id: string) => void;
  onStartEdit: (id: string) => void;
  onCancelEdit: () => void;
  onSaveEdit: (id: string, question: string, answer: string) => void;
  onRemove: (id: string) => void;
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

export function CategoryViewCard({
  category,
  weakPoints,
  expanded,
  onToggle,
  editingId,
  onToggleMastered,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onRemove,
  disableScrollIntoView = false,
  isAddingQuestion,
  onStartAddQuestion,
  onCancelAddQuestion,
  onSaveNewQuestion,
}: CategoryViewCardProps) {
  const { t } = useT("levelUp");
  const cardRef = useRef<HTMLDivElement>(null);
  const categoryName = getCategoryDisplayName(category, t);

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
                      onToggleMastered={onToggleMastered}
                      onStartEdit={onStartEdit}
                      onCancelEdit={onCancelEdit}
                      onSaveEdit={onSaveEdit}
                      onRemove={onRemove}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
              {isAddingQuestion ? (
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
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
