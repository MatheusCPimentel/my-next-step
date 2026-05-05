import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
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
import type { Job } from "@/pages/Board/types";

const NO_CATEGORY = "__none__";
const MAX_QUESTIONS = 10;

export type InterviewQuestion = {
  question: string;
  answer: string;
  categoryId?: string;
};

export type DiscardOutcome =
  | { kind: "removed" }
  | {
      kind: "rejected";
      stageId: string | null;
      sentToLevelUp: boolean;
      questions: {
        categoryId: string | null;
        stageId: string | null;
        stageName: string | null;
        question: string;
        answer: string;
      }[];
    };

type Step = "prompt" | "stage" | "debrief";

interface DiscardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  job: Job | null;
  onConfirm: (outcome: DiscardOutcome) => void;
}

const initialStageId = (job: Job | null): string | null => {
  if (!job || job.status === "applied") return null;
  return job.currentStageId ?? null;
};

export function DiscardDialog({
  open,
  onOpenChange,
  job,
  onConfirm,
}: DiscardDialogProps) {
  const { t } = useT(["board", "common"]);
  const [step, setStep] = useState<Step>("prompt");
  const [stageId, setStageId] = useState<string | null>(() =>
    initialStageId(job),
  );
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [showErrors, setShowErrors] = useState(false);
  const [lastCategoryId, setLastCategoryId] = useState<string | undefined>(
    undefined,
  );
  const [expandedIndices, setExpandedIndices] = useState<Set<number>>(
    new Set(),
  );
  const questionsListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setStep("prompt");
    setStageId(initialStageId(job));
    setQuestions([]);
    setShowErrors(false);
    setLastCategoryId(undefined);
    setExpandedIndices(new Set());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job?.id]);

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
  };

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

  const resolvedStageName =
    stageId && job
      ? (job.pipeline.find((s) => s.id === stageId)?.name ?? null)
      : null;

  const handlePromptDiscard = () => {
    onConfirm({ kind: "removed" });
  };

  const handlePromptMarkAsRejected = () => {
    setStep("stage");
  };

  const handleConfirmDebrief = () => {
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

  const company = job?.company ?? "";

  const title =
    step === "prompt"
      ? t("board:discardDialog.chooseTitle", { company })
      : step === "stage"
        ? t("board:discardDialog.stageTitle")
        : t("board:discardDialog.debriefTitle");

  const description =
    step === "prompt"
      ? t("board:discardDialog.chooseDescription")
      : step === "stage"
        ? t("board:discardDialog.stageDescription")
        : t("board:discardDialog.debriefDescription");

  const pipelineStages = job?.pipeline ?? [];

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="p-6">
        {job && (
          <>
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              {description && (
                <DialogDescription>{description}</DialogDescription>
              )}
            </DialogHeader>

            {step === "prompt" ? (
              <div className="flex flex-col gap-2.5 mt-3">
                <button
                  type="button"
                  onClick={handlePromptDiscard}
                  className="flex items-center gap-3.5 rounded-md border border-border hover:border-border-hover bg-transparent px-4 py-3.5 text-left transition-colors cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-full bg-overlay flex items-center justify-center shrink-0">
                    <XCircle size={16} className="text-muted" />
                  </span>
                  <span className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-sm font-medium text-primary">
                      {t("board:discardDialog.discardOption.title")}
                    </span>
                    <span className="text-xs text-muted">
                      {t("board:discardDialog.discardOption.description")}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handlePromptMarkAsRejected}
                  className="flex items-center gap-3.5 rounded-md border border-amber/30 hover:border-amber/50 bg-transparent px-4 py-3.5 text-left transition-colors cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-full bg-amber/10 flex items-center justify-center shrink-0">
                    <AlertCircle size={16} className="text-amber" />
                  </span>
                  <span className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-sm font-medium text-primary">
                      {t("board:discardDialog.rejectedOption.title")}
                    </span>
                    <span className="text-xs text-muted">
                      {t("board:discardDialog.rejectedOption.description")}
                    </span>
                  </span>
                </button>
              </div>
            ) : step === "stage" ? (
              <div className="flex flex-col gap-2 mt-2">
                {pipelineStages.length === 0 ? (
                  <>
                    <p className="text-xs text-muted">
                      {t("board:discardDialog.noStages")}
                    </p>
                    <div className="border-t border-border pt-4 flex justify-end gap-2 mt-2">
                      <Button variant="ghost" onClick={() => setStep("prompt")}>
                        {t("board:discardDialog.back")}
                      </Button>
                      <Button
                        onClick={() => {
                          setStageId(null);
                          setStep("debrief");
                        }}
                      >
                        {t("board:discardDialog.noStagesContinue")}
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex flex-col gap-2 mt-3">
                      {pipelineStages.map((stage) => {
                        const isSelected = stage.id === stageId;
                        return (
                          <button
                            key={stage.id}
                            type="button"
                            onClick={() => setStageId(stage.id)}
                            className={`flex items-center gap-3 rounded-md border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                              isSelected
                                ? "border-purple/50"
                                : "border-border hover:border-border-hover"
                            }`}
                          >
                            {isSelected ? (
                              <span className="w-4 h-4 rounded-full bg-purple flex items-center justify-center shrink-0">
                                <Check size={10} className="text-primary" />
                              </span>
                            ) : (
                              <span className="w-4 h-4 rounded-full border-[1.5px] border-muted shrink-0" />
                            )}
                            <span
                              className={`text-sm ${
                                isSelected ? "text-primary" : "text-muted"
                              }`}
                            >
                              {stage.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="border-t border-border pt-4 flex justify-end gap-2 mt-2">
                      <Button variant="ghost" onClick={() => setStep("prompt")}>
                        {t("board:discardDialog.back")}
                      </Button>
                      <Button
                        onClick={() => setStep("debrief")}
                        disabled={!stageId}
                      >
                        {t("board:discardDialog.stageContinue")}
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-3 mt-3">
                <div
                  ref={questionsListRef}
                  className="flex flex-col gap-3 max-h-[360px] overflow-y-auto pr-1"
                >
                  {questions.map((q, index) => {
                    const isExpanded = expandedIndices.has(index);
                    const collapsedCategory =
                      !isExpanded && q.categoryId
                        ? INITIAL_CATEGORIES.find((c) => c.id === q.categoryId)
                        : null;
                    return (
                      <div
                        key={index}
                        className="rounded-md border border-border bg-transparent px-4 py-3.5 flex flex-col gap-2.5"
                      >
                        <div
                          role="button"
                          tabIndex={0}
                          aria-expanded={isExpanded}
                          onClick={() => toggleExpanded(index)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              toggleExpanded(index);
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

                            {collapsedCategory && (
                              <span className="text-muted">•</span>
                            )}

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
                                removeQuestion(index);
                              }}
                              aria-label={t(
                                "board:discardDialog.removeQuestionAria",
                              )}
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
                                  value={q.question}
                                  onChange={(e) =>
                                    updateQuestion(
                                      index,
                                      "question",
                                      e.target.value,
                                    )
                                  }
                                  placeholder={t(
                                    "board:discardDialog.questionPlaceholder",
                                  )}
                                  aria-invalid={
                                    showErrors && !q.question.trim()
                                      ? true
                                      : undefined
                                  }
                                  className="border-0 bg-transparent px-0 h-auto py-1 text-sm text-primary placeholder:text-muted focus-visible:ring-0 focus-visible:border-transparent"
                                />
                                <div className="border-t border-border" />
                                <Textarea
                                  value={q.answer}
                                  onChange={(e) =>
                                    updateQuestion(
                                      index,
                                      "answer",
                                      e.target.value,
                                    )
                                  }
                                  placeholder={t(
                                    "board:discardDialog.answerPlaceholder",
                                  )}
                                  maxLength={QA_MAX_LENGTH}
                                  aria-invalid={
                                    showErrors && !q.answer.trim()
                                      ? true
                                      : undefined
                                  }
                                  className="px-0 min-h-[100px]"
                                  counterCompanionNode={
                                    <Select
                                      value={q.categoryId ?? NO_CATEGORY}
                                      onValueChange={(value) =>
                                        updateQuestionCategory(
                                          index,
                                          value === NO_CATEGORY
                                            ? undefined
                                            : value,
                                        )
                                      }
                                    >
                                      <SelectTrigger
                                        size="sm"
                                        aria-label={t(
                                          "board:discardDialog.categoryAriaLabel",
                                        )}
                                        className="text-muted hover:text-primary"
                                      >
                                        {(() => {
                                          const cat = q.categoryId
                                            ? INITIAL_CATEGORIES.find(
                                                (c) => c.id === q.categoryId,
                                              )
                                            : undefined;
                                          if (cat) {
                                            return (
                                              <span className="flex items-center gap-2 min-w-0">
                                                <span
                                                  className={`w-2 h-2 rounded-full shrink-0 ${COLOR_DOT[cat.color]}`}
                                                />
                                                <span className="truncate max-w-[100px]">
                                                  {cat.name}
                                                </span>
                                              </span>
                                            );
                                          }
                                          return (
                                            <span className="flex items-center gap-2 min-w-0">
                                              <span className="w-2 h-2 rounded-full shrink-0 bg-muted" />
                                              <span className="truncate max-w-[100px]">
                                                {t(
                                                  "board:discardDialog.noCategory",
                                                )}
                                              </span>
                                            </span>
                                          );
                                        })()}
                                      </SelectTrigger>
                                      <SelectContent
                                        position="popper"
                                        sideOffset={4}
                                      >
                                        <SelectItem value={NO_CATEGORY}>
                                          <span className="flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full shrink-0 bg-muted" />
                                            <span>
                                              {t(
                                                "board:discardDialog.noCategory",
                                              )}
                                            </span>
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
                  })}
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
                  <Button
                    variant="ghost"
                    onClick={() =>
                      setStep(pipelineStages.length > 0 ? "stage" : "prompt")
                    }
                  >
                    {t("board:discardDialog.back")}
                  </Button>
                  <Button onClick={handleConfirmDebrief}>
                    {t("common:buttons.confirm")}
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
