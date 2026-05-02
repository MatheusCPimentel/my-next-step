import { useEffect, useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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

type Step = "intent" | "stage" | "choose" | "debrief";

interface DiscardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  job: Job | null;
  onConfirm: (outcome: DiscardOutcome) => void;
}

const initialStep = (): Step => "intent";

const stepAfterIntent = (job: Job | null): Step => {
  if (!job) return "choose";
  if (job.status !== "applied") return "stage";
  return "choose";
};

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
  const [step, setStep] = useState<Step>(() => initialStep());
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

  useEffect(() => {
    setStep(initialStep());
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
    if (questions.length >= 8) return;
    const newIndex = questions.length;
    setQuestions((prev) => [
      ...prev,
      lastCategoryId
        ? { question: "", answer: "", categoryId: lastCategoryId }
        : { question: "", answer: "" },
    ]);
    setExpandedIndices(new Set([newIndex]));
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

  const handleIntentDiscarded = () => {
    onConfirm({ kind: "removed" });
  };

  const handleIntentRejected = () => {
    setStep(stepAfterIntent(job));
  };

  const handleDiscardOption = () => {
    onConfirm({
      kind: "rejected",
      stageId,
      sentToLevelUp: false,
      questions: [],
    });
  };

  const handleConfirmDebrief = () => {
    const hasInvalid = questions.some(
      (q) => !q.question.trim() || !q.answer.trim(),
    );
    const hasOverflow = questions.some(
      (q) => q.answer.length > QA_MAX_LENGTH,
    );
    if (hasInvalid || hasOverflow) {
      setShowErrors(true);
      return;
    }
    onConfirm({
      kind: "rejected",
      stageId,
      sentToLevelUp: true,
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
    step === "intent"
      ? t("board:discardDialog.intentTitle")
      : step === "choose"
        ? t("board:discardDialog.chooseTitle", { company })
        : step === "stage"
          ? t("board:discardDialog.stageTitle")
          : t("board:discardDialog.debriefTitle");

  const description =
    step === "intent"
      ? t("board:discardDialog.intentDescription")
      : step === "choose"
        ? t("board:discardDialog.chooseDescription")
        : step === "stage"
          ? t("board:discardDialog.stageDescription")
          : t("board:discardDialog.debriefDescription");

  const pipelineStages = job?.pipeline ?? [];

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        {job && (
          <>
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              <DialogDescription>{description}</DialogDescription>
            </DialogHeader>

            {step === "intent" ? (
              <div className="flex flex-col gap-3 mt-2">
                <button
                  type="button"
                  onClick={handleIntentDiscarded}
                  className="flex flex-col items-start gap-1 rounded-lg border border-border bg-overlay hover:bg-overlay/80 p-4 text-left transition-colors"
                >
                  <span className="text-sm font-medium text-primary">
                    {t("board:discardDialog.intentDiscarded")}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleIntentRejected}
                  className="flex flex-col items-start gap-1 rounded-lg border border-purple bg-purple hover:bg-purple/90 p-4 text-left transition-colors"
                >
                  <span className="text-sm font-medium text-primary">
                    {t("board:discardDialog.intentRejected")}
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
                    <DialogFooter>
                      <Button
                        onClick={() => {
                          setStageId(null);
                          setStep("choose");
                        }}
                      >
                        {t("board:discardDialog.noStagesContinue")}
                      </Button>
                    </DialogFooter>
                  </>
                ) : (
                  <>
                    <div className="flex flex-col gap-2">
                      {pipelineStages.map((stage) => {
                        const isSelected = stage.id === stageId;
                        return (
                          <button
                            key={stage.id}
                            type="button"
                            onClick={() => setStageId(stage.id)}
                            className={`flex items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors ${
                              isSelected
                                ? "border-purple bg-purple/15"
                                : "border-border bg-overlay hover:bg-overlay/80"
                            }`}
                          >
                            <span className="text-sm text-primary">
                              {stage.name}
                            </span>
                            {isSelected && (
                              <span className="text-xs text-purple-soft">
                                {t("board:discardDialog.selectStage")}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <DialogFooter>
                      <Button
                        onClick={() => setStep("choose")}
                        disabled={!stageId}
                      >
                        {t("board:discardDialog.stageContinue")}
                      </Button>
                    </DialogFooter>
                  </>
                )}
              </div>
            ) : step === "choose" ? (
              <div className="grid grid-cols-2 gap-3 mt-2">
                <button
                  type="button"
                  onClick={handleDiscardOption}
                  className="flex flex-col items-start gap-1 rounded-lg border border-border bg-overlay hover:bg-overlay/80 p-4 text-left transition-colors"
                >
                  <span className="text-sm font-medium text-primary">
                    {t("board:discardDialog.discardOption.title")}
                  </span>
                  <span className="text-xs text-muted">
                    {t("board:discardDialog.discardOption.description")}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep("debrief")}
                  className="flex flex-col items-start gap-1 rounded-lg border border-purple bg-purple hover:bg-purple/90 p-4 text-left transition-colors"
                >
                  <span className="text-sm font-medium text-primary">
                    {t("board:discardDialog.rejectedOption.title")}
                  </span>
                  <span className="text-xs text-primary/80">
                    {t("board:discardDialog.rejectedOption.description")}
                  </span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3 mt-2">
                <div className="flex flex-col gap-3 max-h-[360px] overflow-y-auto pr-1">
                  {questions.map((q, index) => {
                    const isExpanded = expandedIndices.has(index);
                    const collapsedCategory =
                      !isExpanded && q.categoryId
                        ? INITIAL_CATEGORIES.find((c) => c.id === q.categoryId)
                        : null;
                    return (
                      <div
                        key={index}
                        className="rounded-lg border border-border bg-overlay px-2 py-1 flex flex-col gap-2"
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
                          className="flex items-center gap-2 px-1 py-1 cursor-pointer select-none"
                        >
                          <span className="text-xs font-medium uppercase tracking-wide text-muted">
                            {t("board:discardDialog.questionLabel", {
                              n: String(index + 1),
                            })}
                          </span>
                          {collapsedCategory && (
                            <span className="text-xs text-muted truncate">
                              · {collapsedCategory.name}
                            </span>
                          )}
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
                            <ChevronDown
                              size={16}
                              className={`text-muted transition-transform duration-200 ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                            />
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
                              <div className="flex flex-col gap-2">
                                <div className="flex items-start gap-2">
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
                                    className="flex-1 border-b-0"
                                  />
                                </div>
                                <div className="border-b border-border" />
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
                {questions.length < 8 && (
                  <button
                    type="button"
                    onClick={addQuestion}
                    className="self-start inline-flex items-center gap-2 text-sm text-secondary hover:text-primary transition-colors"
                  >
                    <Plus size={14} />
                    <span>{t("board:discardDialog.addQuestion")}</span>
                  </button>
                )}
                <DialogFooter className="sm:items-center">
                  {showErrors &&
                  questions.some((q) => q.answer.length > QA_MAX_LENGTH) ? (
                    <p className="text-red-500 text-xs sm:mr-auto">
                      {t("board:discardDialog.answerTooLong", {
                        max: String(QA_MAX_LENGTH),
                      })}
                    </p>
                  ) : (
                    showErrors &&
                    questions.some(
                      (q) => !q.question.trim() || !q.answer.trim(),
                    ) && (
                      <p className="text-red-500 text-xs sm:mr-auto">
                        {t("board:discardDialog.fillAllFields")}
                      </p>
                    )
                  )}
                  <Button onClick={handleConfirmDebrief}>
                    {t("common:buttons.confirm")}
                  </Button>
                </DialogFooter>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
