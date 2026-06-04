import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/hooks";
import { QA_MAX_LENGTH } from "@/lib/utils";
import type { JobOutcome } from "@/pages/Board/types";
import { MAX_QUESTIONS, type InterviewQuestion } from "./helpers";
import { QuestionItem } from "./QuestionItem";

type DebriefStepProps = {
  stageId: string | null;
  resolvedStageName: string | null;
  onBack: () => void;
  onConfirm: (outcome: JobOutcome) => void;
};

export function DebriefStep({
  stageId,
  resolvedStageName,
  onBack,
  onConfirm,
}: DebriefStepProps) {
  const { t } = useT(["board", "common"]);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [showErrors, setShowErrors] = useState(false);
  const [lastCategoryId, setLastCategoryId] = useState<string | undefined>(
    undefined,
  );
  const [expandedIndices, setExpandedIndices] = useState<Set<number>>(
    new Set(),
  );
  const questionsListRef = useRef<HTMLDivElement>(null);

  const addQuestion = () => {
    if (questions.length >= MAX_QUESTIONS) return;
    const newIndex = questions.length;
    setQuestions((prev) => [
      ...prev,
      lastCategoryId
        ? { question: "", answer: "", categoryId: lastCategoryId }
        : { question: "", answer: "" },
    ]);
    setExpandedIndices(new Set([newIndex]));
    window.setTimeout(() => {
      const el = questionsListRef.current;
      if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }, 240);
  };

  const toggleExpanded = (index: number) => {
    setExpandedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const updateQuestion = (
    index: number,
    field: "question" | "answer",
    value: string,
  ) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, [field]: value } : q)),
    );
  };

  const updateQuestionCategory = (
    index: number,
    categoryId: string | undefined,
  ) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, categoryId } : q)),
    );
    setLastCategoryId(categoryId);
  };

  const removeQuestion = (index: number) => {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
    setExpandedIndices((prev) => {
      const next = new Set<number>();
      prev.forEach((idx) => {
        if (idx === index) return;
        next.add(idx > index ? idx - 1 : idx);
      });
      return next;
    });
  };

  const handleConfirm = () => {
    const hasInvalid = questions.some(
      (q) => !q.question.trim() || !q.answer.trim(),
    );
    const hasOverflow = questions.some((q) => q.answer.length > QA_MAX_LENGTH);
    if (hasInvalid || hasOverflow) {
      setShowErrors(true);
      return;
    }
    onConfirm({
      kind: "rejected",
      stageId,
      at: new Date().toISOString(),
      sentToLevelUp: questions.length > 0,
      questions: questions.map((q) => ({
        categoryId: q.categoryId ?? null,
        stageId,
        stageName: resolvedStageName,
        question: q.question,
        answer: q.answer,
      })),
    });
  };

  return (
    <div className="flex flex-col gap-3 mt-3">
      <div
        ref={questionsListRef}
        className="flex flex-col gap-3 max-h-[360px] overflow-y-auto pr-1"
      >
        {questions.map((q, index) => (
          <QuestionItem
            key={index}
            index={index}
            question={q}
            isExpanded={expandedIndices.has(index)}
            showErrors={showErrors}
            onToggleExpanded={toggleExpanded}
            onRemove={removeQuestion}
            onChangeField={updateQuestion}
            onChangeCategory={updateQuestionCategory}
          />
        ))}
      </div>
      {questions.length < MAX_QUESTIONS && (
        <button
          type="button"
          onClick={addQuestion}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-md border border-dashed border-purple/40 hover:border-purple/60 text-sm text-purple-soft hover:text-purple-mid transition-colors cursor-pointer"
        >
          <Plus size={14} />
          <span>{t("board:discardDialog.addQuestion")}</span>
        </button>
      )}
      <div className="border-t border-border pt-4 flex items-center justify-end gap-2 mt-2">
        {showErrors &&
        questions.some((q) => q.answer.length > QA_MAX_LENGTH) ? (
          <p className="text-red-500 text-xs mr-auto">
            {t("board:discardDialog.answerTooLong", {
              max: String(QA_MAX_LENGTH),
            })}
          </p>
        ) : (
          showErrors &&
          questions.some(
            (q) => !q.question.trim() || !q.answer.trim(),
          ) && (
            <p className="text-red-500 text-xs mr-auto">
              {t("board:discardDialog.fillAllFields")}
            </p>
          )
        )}
        <Button variant="ghost" onClick={onBack}>
          {t("board:discardDialog.back")}
        </Button>
        <Button onClick={handleConfirm}>{t("common:buttons.confirm")}</Button>
      </div>
    </div>
  );
}
