import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { useT } from "@/i18n/hooks";
import { QA_MAX_LENGTH } from "@/lib/utils";
import { INITIAL_CATEGORIES } from "@/pages/LevelUp/mockData";
import { COLOR_DOT } from "@/pages/LevelUp/components/_shared/colorMap";
import { NO_CATEGORY, type InterviewQuestion } from "./helpers";

type CategoryTriggerLabelProps = { categoryId: string | undefined };

function CategoryTriggerLabel({ categoryId }: CategoryTriggerLabelProps) {
  const { t } = useT("board");
  const category = categoryId
    ? INITIAL_CATEGORIES.find((c) => c.id === categoryId)
    : undefined;
  if (category) {
    return (
      <span className="flex items-center gap-2 min-w-0">
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${COLOR_DOT[category.color]}`}
        />
        <span className="truncate max-w-[100px]">{category.name}</span>
      </span>
    );
  }
  return (
    <span className="flex items-center gap-2 min-w-0">
      <span className="w-2 h-2 rounded-full shrink-0 bg-muted" />
      <span className="truncate max-w-[100px]">
        {t("board:discardDialog.noCategory")}
      </span>
    </span>
  );
}

type QuestionItemProps = {
  index: number;
  question: InterviewQuestion;
  isExpanded: boolean;
  showErrors: boolean;
  onToggleExpanded: (index: number) => void;
  onRemove: (index: number) => void;
  onChangeField: (
    index: number,
    field: "question" | "answer",
    value: string,
  ) => void;
  onChangeCategory: (index: number, categoryId: string | undefined) => void;
};

export function QuestionItem({
  index,
  question,
  isExpanded,
  showErrors,
  onToggleExpanded,
  onRemove,
  onChangeField,
  onChangeCategory,
}: QuestionItemProps) {
  const { t } = useT("board");
  const collapsedCategory =
    !isExpanded && question.categoryId
      ? INITIAL_CATEGORIES.find((c) => c.id === question.categoryId)
      : null;

  return (
    <div className="rounded-md border border-border bg-transparent px-4 py-3.5 flex flex-col gap-2.5">
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        onClick={() => onToggleExpanded(index)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggleExpanded(index);
          }
        }}
        className="flex items-center gap-2 cursor-pointer select-none"
      >
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wide text-muted">
            {t("board:discardDialog.questionLabel", {
              n: String(index + 1),
            })}
          </span>

          {collapsedCategory && <span className="text-muted">•</span>}

          {collapsedCategory && (
            <span className="text-xs text-muted truncate">
              {collapsedCategory.name}
            </span>
          )}
        </div>
        <span className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(index);
            }}
            aria-label={t("board:discardDialog.removeQuestionAria")}
            className="flex items-center justify-center w-7 h-7 text-muted hover:text-primary"
          >
            <Trash2 size={14} />
          </button>
          {isExpanded ? (
            <ChevronUp
              size={16}
              className="text-muted hover:text-primary"
            />
          ) : (
            <ChevronDown
              size={16}
              className="text-muted hover:text-primary"
            />
          )}
        </span>
      </div>
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: {
                duration: 0.22,
                ease: [0.4, 0, 0.2, 1],
              },
              opacity: {
                duration: 0.18,
                ease: [0.4, 0, 0.2, 1],
              },
            }}
            style={{ overflow: "hidden" }}
          >
            <div className="flex flex-col gap-2.5">
              <Input
                value={question.question}
                onChange={(e) =>
                  onChangeField(index, "question", e.target.value)
                }
                placeholder={t("board:discardDialog.questionPlaceholder")}
                aria-invalid={
                  showErrors && !question.question.trim() ? true : undefined
                }
                className="border-0 bg-transparent px-0 h-auto py-1 text-sm text-primary placeholder:text-muted focus-visible:ring-0 focus-visible:border-transparent"
              />
              <div className="border-t border-border" />
              <Textarea
                value={question.answer}
                onChange={(e) =>
                  onChangeField(index, "answer", e.target.value)
                }
                placeholder={t("board:discardDialog.answerPlaceholder")}
                maxLength={QA_MAX_LENGTH}
                aria-invalid={
                  showErrors && !question.answer.trim() ? true : undefined
                }
                className="px-0 min-h-[100px]"
                counterCompanionNode={
                  <Select
                    value={question.categoryId ?? NO_CATEGORY}
                    onValueChange={(value) =>
                      onChangeCategory(
                        index,
                        value === NO_CATEGORY ? undefined : value,
                      )
                    }
                  >
                    <SelectTrigger
                      size="sm"
                      aria-label={t("board:discardDialog.categoryAriaLabel")}
                      className="text-muted hover:text-primary"
                    >
                      <CategoryTriggerLabel categoryId={question.categoryId} />
                    </SelectTrigger>
                    <SelectContent position="popper" sideOffset={4}>
                      <SelectItem value={NO_CATEGORY}>
                        <span className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full shrink-0 bg-muted" />
                          <span>{t("board:discardDialog.noCategory")}</span>
                        </span>
                      </SelectItem>
                      {INITIAL_CATEGORIES.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          <span className="flex items-center gap-2">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${COLOR_DOT[c.color]}`}
                            />
                            <span>{c.name}</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                }
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
