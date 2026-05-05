import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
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
  horizontalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { differenceInDays, format } from "date-fns";
import { motion } from "framer-motion";
import {
  Calendar,
  Check,
  Clock,
  GripVertical,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Workflow,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/DatePicker";
import { TimePicker } from "@/components/TimePicker";
import { useT } from "@/i18n/hooks";
import { cn, genId } from "@/lib/utils";
import { getDateLocale } from "@/lib/dateLocale";
import { hasExplicitTime } from "@/lib/timezone";
import type { PipelineStage } from "@/pages/Board/types";

interface PipelineEditorProps {
  pipeline: PipelineStage[];
  currentStageId: string | null;
  onChange: (next: {
    pipeline: PipelineStage[];
    currentStageId: string | null;
  }) => void;
  jobCreatedAt?: string;
}

type StageState = "passed" | "current" | "upcoming";

const LABEL_CLASS = "text-[11px] uppercase tracking-wide font-bold";
const STEPPER_LABEL_CLASS =
  "text-[10px] md:text-[11px] uppercase tracking-wide font-bold";
const NOTES_MAX = 500;

export function isValidStageOrder(
  pipeline: PipelineStage[],
  currentStageId: string | null,
): boolean {
  let phase: "passed" | "after-current" = "passed";
  for (const stage of pipeline) {
    const isPassed = Boolean(stage.completedAt);
    const isCurrent = !isPassed && stage.id === currentStageId;
    if (phase === "passed") {
      if (isPassed) continue;
      phase = "after-current";
      continue;
    }
    if (isPassed) return false;
    if (isCurrent) return false;
  }
  return true;
}

function deriveState(
  stage: PipelineStage,
  currentStageId: string | null,
): StageState {
  if (stage.completedAt) return "passed";
  if (stage.id === currentStageId) return "current";
  return "upcoming";
}

function computeInitialSelection(
  pipeline: PipelineStage[],
  currentStageId: string | null,
): string | null {
  if (currentStageId && pipeline.some((s) => s.id === currentStageId)) {
    return currentStageId;
  }
  return pipeline[0]?.id ?? null;
}

export function PipelineEditor({
  pipeline,
  currentStageId,
  onChange,
  jobCreatedAt,
}: PipelineEditorProps) {
  const { t } = useT(["common", "board"]);

  const [selectedStageId, setSelectedStageId] = useState<string | null>(() =>
    computeInitialSelection(pipeline, currentStageId),
  );
  const [isAddingInline, setIsAddingInline] = useState(false);

  useEffect(() => {
    if (selectedStageId && !pipeline.some((s) => s.id === selectedStageId)) {
      const fallback = computeInitialSelection(pipeline, currentStageId);
      setSelectedStageId(fallback);
    }
  }, [pipeline, currentStageId, selectedStageId]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
  );

  const stageIds = pipeline.map((s) => s.id);
  const selectedStage = selectedStageId
    ? (pipeline.find((s) => s.id === selectedStageId) ?? null)
    : null;

  const handleSelect = (stageId: string) => {
    setSelectedStageId(stageId);
  };

  const markComplete = (stageId: string) => {
    const stage = pipeline.find((s) => s.id === stageId);
    if (!stage || stage.completedAt) return;
    const nowIso = new Date().toISOString();
    const nextPipeline = pipeline.map((s) =>
      s.id === stageId ? { ...s, completedAt: nowIso } : s,
    );
    const idx = pipeline.findIndex((s) => s.id === stageId);
    const nextStage = nextPipeline
      .slice(idx + 1)
      .find((s) => !s.completedAt && s.id !== stageId);
    onChange({
      pipeline: nextPipeline,
      currentStageId: nextStage ? nextStage.id : null,
    });
  };

  const addStage = (rawName: string) => {
    const name = rawName.trim();
    if (!name) return;
    const newStage: PipelineStage = { id: genId(), name };
    const nextPipeline = [...pipeline, newStage];
    const nextCurrentStageId =
      currentStageId === null ? newStage.id : currentStageId;
    onChange({ pipeline: nextPipeline, currentStageId: nextCurrentStageId });
    setSelectedStageId(newStage.id);
  };

  const renameStage = (stageId: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    const nextPipeline = pipeline.map((s) =>
      s.id === stageId ? { ...s, name: trimmed } : s,
    );
    onChange({ pipeline: nextPipeline, currentStageId });
  };

  const deleteStage = (stageId: string) => {
    const nextPipeline = pipeline.filter((s) => s.id !== stageId);
    const nextCurrentStageId =
      currentStageId === stageId ? null : currentStageId;
    onChange({ pipeline: nextPipeline, currentStageId: nextCurrentStageId });
  };

  const editStageCompletedAt = (stageId: string, iso: string) => {
    const nextPipeline = pipeline.map((s) =>
      s.id === stageId ? { ...s, completedAt: iso } : s,
    );
    onChange({ pipeline: nextPipeline, currentStageId });
  };

  const editStageStartedAt = (stageId: string, iso: string) => {
    const nextPipeline = pipeline.map((s) =>
      s.id === stageId ? { ...s, startedAt: iso } : s,
    );
    onChange({ pipeline: nextPipeline, currentStageId });
  };

  const reopenStage = (stageId: string) => {
    const stage = pipeline.find((s) => s.id === stageId);
    if (!stage || !stage.completedAt) return;
    const nextPipeline = pipeline.map((s) =>
      s.id === stageId ? { ...s, completedAt: undefined } : s,
    );
    onChange({ pipeline: nextPipeline, currentStageId: stageId });
    setSelectedStageId(stageId);
  };

  const mostRecentPassedId = pipeline.reduce<{
    id: string | null;
    time: number;
  }>(
    (acc, s) => {
      if (!s.completedAt) return acc;
      const time = new Date(s.completedAt).getTime();
      return time > acc.time ? { id: s.id, time } : acc;
    },
    { id: null, time: -Infinity },
  ).id;

  const editStageNotes = (stageId: string, notes: string) => {
    const stage = pipeline.find((s) => s.id === stageId);
    if (!stage) return;
    const previous = stage.notes ?? "";
    if (previous === notes) return;
    const nextPipeline = pipeline.map((s) =>
      s.id === stageId
        ? { ...s, notes: notes.length > 0 ? notes : undefined }
        : s,
    );
    onChange({ pipeline: nextPipeline, currentStageId });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const fromIndex = stageIds.indexOf(String(active.id));
    const toIndex = stageIds.indexOf(String(over.id));
    if (fromIndex === -1 || toIndex === -1) return;
    const nextPipeline = arrayMove(pipeline, fromIndex, toIndex);
    if (!isValidStageOrder(nextPipeline, currentStageId)) return;
    onChange({ pipeline: nextPipeline, currentStageId });
  };

  if (pipeline.length === 0) {
    return (
      <EmptyState
        title={t("board:jobView.pipeline.emptyTitle")}
        hint={t("board:jobView.pipeline.emptyHint")}
        addLabel={t("board:jobView.pipeline.addStage")}
        isAdding={isAddingInline}
        placeholder={t("board:jobView.pipeline.addStagePlaceholder")}
        onStartAdd={() => setIsAddingInline(true)}
        onCancelAdd={() => setIsAddingInline(false)}
        onSubmitAdd={(name) => {
          addStage(name);
          setIsAddingInline(false);
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4 w-full min-w-0">
      <ScrollableStepper>
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <SortableContext
            items={stageIds}
            strategy={horizontalListSortingStrategy}
          >
            <ol className="flex items-start gap-0 min-w-max px-6">
              {pipeline.map((stage, index) => {
                const state = deriveState(stage, currentStageId);
                const nextStage = pipeline[index + 1];
                const nextState = nextStage
                  ? deriveState(nextStage, currentStageId)
                  : null;
                return (
                  <StepperNode
                    key={stage.id}
                    stage={stage}
                    state={state}
                    index={index}
                    isSelected={selectedStageId === stage.id}
                    nextState={nextState}
                    isLast={index === pipeline.length - 1}
                    onSelect={() => handleSelect(stage.id)}
                    reorderAria={t("board:jobView.pipeline.reorderStageAria")}
                    currentLabel={t("board:jobView.pipeline.currentLabel")}
                    stageLabel={t("board:jobView.pipeline.stageNumber", {
                      n: String(index + 1),
                    })}
                  />
                );
              })}
              <AddStepperNode
                isAdding={isAddingInline}
                placeholder={t("board:jobView.pipeline.addStagePlaceholder")}
                addAria={t("board:jobView.pipeline.addStage")}
                addStageLabel={t("board:jobView.pipeline.addStageLabel")}
                hasPrevious={pipeline.length > 0}
                onStart={() => setIsAddingInline(true)}
                onCancel={() => setIsAddingInline(false)}
                onSubmit={(name) => {
                  addStage(name);
                  setIsAddingInline(false);
                }}
              />
            </ol>
          </SortableContext>
        </DndContext>
      </ScrollableStepper>
      {selectedStage && (
        <div className="w-full">
          <DetailContent
            stage={selectedStage}
            state={deriveState(selectedStage, currentStageId)}
            canReopen={selectedStage.id === mostRecentPassedId}
            onMarkComplete={() => markComplete(selectedStage.id)}
            onReopen={() => reopenStage(selectedStage.id)}
            onRename={(name) => renameStage(selectedStage.id, name)}
            onEditCompletedAt={(iso) =>
              editStageCompletedAt(selectedStage.id, iso)
            }
            onEditStartedAt={(iso) => editStageStartedAt(selectedStage.id, iso)}
            onEditNotes={(notes) => editStageNotes(selectedStage.id, notes)}
            onDelete={() => deleteStage(selectedStage.id)}
            t={t}
          />
        </div>
      )}
      {jobCreatedAt && (
        <div className="w-full">
          <ProcessInsights
            pipeline={pipeline}
            currentStageId={currentStageId}
            jobCreatedAt={jobCreatedAt}
            t={t}
          />
        </div>
      )}
    </div>
  );
}

type TFunction = ReturnType<typeof useT>["t"];

function ProcessInsights({
  pipeline,
  currentStageId,
  jobCreatedAt,
  t,
}: {
  pipeline: PipelineStage[];
  currentStageId: string | null;
  jobCreatedAt: string;
  t: TFunction;
}) {
  if (pipeline.length === 0) return null;

  const now = new Date();
  const completedTimes = pipeline
    .map((s) => (s.completedAt ? new Date(s.completedAt).getTime() : null))
    .filter((x): x is number => x !== null);
  const earliestCompletedMs =
    completedTimes.length > 0 ? Math.min(...completedTimes) : null;
  const startedReference = earliestCompletedMs
    ? new Date(earliestCompletedMs)
    : new Date(jobCreatedAt);
  const startedDays = Math.max(0, differenceInDays(now, startedReference));

  const currentStage = currentStageId
    ? (pipeline.find((s) => s.id === currentStageId) ?? null)
    : null;
  let currentDays: number | null = null;
  if (currentStage) {
    const idx = pipeline.findIndex((s) => s.id === currentStage.id);
    let reference: Date;
    if (currentStage.startedAt) {
      reference = new Date(currentStage.startedAt);
    } else {
      const previousCompleted = pipeline
        .slice(0, idx)
        .reverse()
        .find((s) => s.completedAt);
      reference = previousCompleted?.completedAt
        ? new Date(previousCompleted.completedAt)
        : new Date(jobCreatedAt);
    }
    currentDays = Math.max(0, differenceInDays(now, reference));
  }

  const completedCount = completedTimes.length;
  const totalCount = pipeline.length;

  const startedLabel =
    startedDays === 0
      ? t("board:jobView.pipeline.processInsights.startedToday")
      : t("board:jobView.pipeline.processInsights.startedDaysAgo", {
          count: startedDays,
        });
  const currentLabel =
    currentDays === null
      ? null
      : currentDays === 0
        ? t("board:jobView.pipeline.processInsights.atCurrentToday")
        : t("board:jobView.pipeline.processInsights.atCurrentForDays", {
            count: currentDays,
          });

  return (
    <div className="bg-overlay rounded-lg p-4 flex flex-col gap-2">
      <span className={cn(LABEL_CLASS, "text-muted")}>
        {t("board:jobView.pipeline.processInsights.title")}
      </span>
      <ul className="flex flex-col gap-1.5 text-sm text-secondary">
        <li>{startedLabel}</li>
        {currentLabel && <li>{currentLabel}</li>}
        <li>
          {t(
            "board:jobView.pipeline.processInsights.stagesCompleted",
            "{{completed}} of {{count}} stages completed",
            { completed: completedCount, count: totalCount },
          )}
        </li>
      </ul>
    </div>
  );
}

function ScrollableStepper({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full min-w-0">
      <div className="overflow-x-auto pt-6 pb-4">{children}</div>
      <span
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-surface to-transparent"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-surface to-transparent"
      />
    </div>
  );
}

function StageCircle({
  state,
  index,
  isSelected,
}: {
  state: StageState;
  index: number;
  isSelected: boolean;
}) {
  const selectedRing = isSelected
    ? "ring-2 ring-purple-soft/40 ring-offset-2 ring-offset-surface"
    : "";

  if (state === "passed") {
    return (
      <span
        className={cn(
          "relative w-7 h-7 md:w-8 md:h-8 rounded-full bg-purple flex items-center justify-center",
          selectedRing,
        )}
      >
        <Check size={14} className="text-primary" />
      </span>
    );
  }
  if (state === "current") {
    return (
      <span
        className={cn(
          "relative w-9 h-9 md:w-10 md:h-10 rounded-full border-2 border-purple bg-purple/15 flex items-center justify-center",
          selectedRing,
        )}
      >
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-full ring-2 ring-purple/40"
          animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
        />
        <span className="text-xs md:text-sm text-purple-soft font-medium">
          {index + 1}
        </span>
      </span>
    );
  }
  return (
    <span
      className={cn(
        "relative w-7 h-7 md:w-8 md:h-8 rounded-full border border-dashed border-muted bg-transparent flex items-center justify-center",
        selectedRing,
      )}
    >
      <span className="text-[10px] md:text-xs text-muted">{index + 1}</span>
    </span>
  );
}

function connectorClassH(from: StageState, to: StageState) {
  if (from === "passed" && to === "passed") return "bg-purple";
  if (from === "passed" && to === "current")
    return "bg-gradient-to-r from-purple via-purple to-border";
  return "bg-border";
}

function StepperNode({
  stage,
  state,
  index,
  isSelected,
  nextState,
  isLast,
  onSelect,
  reorderAria,
  currentLabel,
  stageLabel,
}: {
  stage: PipelineStage;
  state: StageState;
  index: number;
  isSelected: boolean;
  nextState: StageState | null;
  isLast: boolean;
  onSelect: () => void;
  reorderAria: string;
  currentLabel: string;
  stageLabel: string;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: stage.id });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const labelToneClass =
    state === "current" ? "text-purple-soft" : "text-muted";
  const labelText = state === "current" ? currentLabel : stageLabel;

  const nameClass =
    state === "current"
      ? "text-primary text-sm font-medium"
      : state === "passed"
        ? "text-secondary text-sm"
        : "text-muted text-sm";

  return (
    <li
      ref={setNodeRef}
      style={style}
      className="group flex items-start flex-shrink-0"
    >
      <div className="flex flex-col items-center gap-2 px-1 min-w-[76px] md:min-w-[88px]">
        <div className="relative h-10 flex items-center">
          <button
            type="button"
            aria-label={reorderAria}
            className="absolute -top-5 left-1/2 -translate-x-1/2 text-muted opacity-0 group-hover:opacity-100 transition-opacity bg-transparent border-0 p-0.5 cursor-grab touch-none"
            {...attributes}
            {...listeners}
          >
            <GripVertical size={12} />
          </button>
          <button
            type="button"
            onClick={onSelect}
            className="bg-transparent border-0 p-0 cursor-pointer"
          >
            <StageCircle state={state} index={index} isSelected={isSelected} />
          </button>
        </div>
        <button
          type="button"
          onClick={onSelect}
          className="flex flex-col items-center gap-0.5 text-center max-w-[120px] bg-transparent border-0 p-0 cursor-pointer"
        >
          <span className={cn(STEPPER_LABEL_CLASS, labelToneClass)}>
            {labelText}
          </span>
          <span className={cn(nameClass, "leading-tight")}>{stage.name}</span>
        </button>
      </div>
      {!isLast && nextState && (
        <div className="flex items-center h-10 px-1 flex-shrink-0">
          <span
            aria-hidden
            className={cn(
              "h-px w-10 md:w-12",
              connectorClassH(state, nextState),
            )}
          />
        </div>
      )}
    </li>
  );
}

function AddStepperNode({
  isAdding,
  placeholder,
  addAria,
  addStageLabel,
  hasPrevious,
  onStart,
  onCancel,
  onSubmit,
}: {
  isAdding: boolean;
  placeholder: string;
  addAria: string;
  addStageLabel: string;
  hasPrevious: boolean;
  onStart: () => void;
  onCancel: () => void;
  onSubmit: (name: string) => void;
}) {
  const { t } = useT("common");
  return (
    <li className="flex items-start flex-shrink-0">
      {hasPrevious && (
        <div className="flex items-center h-10 px-1 flex-shrink-0">
          <span aria-hidden className="h-px w-10 md:w-12 bg-border" />
        </div>
      )}
      <div
        className={cn(
          "flex flex-col items-center gap-2 px-1",
          isAdding ? "" : "min-w-[76px] md:min-w-[88px]",
        )}
      >
        <div className="h-10 flex items-center gap-1">
          {!isAdding ? (
            <button
              type="button"
              onClick={onStart}
              aria-label={addAria}
              className="w-7 h-7 md:w-8 md:h-8 rounded-full border border-dashed border-muted bg-transparent flex items-center justify-center text-muted hover:text-primary hover:border-primary transition-colors cursor-pointer"
            >
              <Plus size={14} />
            </button>
          ) : (
            <>
              <InlineAddInput
                placeholder={placeholder}
                onCancel={onCancel}
                onSubmit={onSubmit}
              />
              <button
                type="button"
                onClick={onCancel}
                aria-label={t("buttons.cancel")}
                className="text-muted hover:text-primary transition-colors bg-transparent border-0 p-1 cursor-pointer"
              >
                <X size={14} />
              </button>
            </>
          )}
        </div>
        {!isAdding && (
          <div className="flex flex-col items-center gap-0.5 text-center max-w-[120px]">
            <span className={cn(STEPPER_LABEL_CLASS, "text-muted")}>
              {addStageLabel}
            </span>
          </div>
        )}
      </div>
    </li>
  );
}

function InlineAddInput({
  placeholder,
  onCancel,
  onSubmit,
}: {
  placeholder: string;
  onCancel: () => void;
  onSubmit: (name: string) => void;
}) {
  const [value, setValue] = useState("");
  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const trimmed = value.trim();
      if (trimmed) onSubmit(trimmed);
      setValue("");
    } else if (e.key === "Escape") {
      e.preventDefault();
      setValue("");
      onCancel();
    }
  };
  return (
    <Input
      autoFocus
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => {
        const trimmed = value.trim();
        if (trimmed) {
          onSubmit(trimmed);
          setValue("");
        }
      }}
      onKeyDown={handleKey}
      placeholder={placeholder}
      aria-label={placeholder}
      className="h-9 w-40 md:w-48 text-sm"
    />
  );
}

function StatusBadge({
  state,
  passedLabel,
  currentLabel,
  upcomingLabel,
}: {
  state: StageState;
  passedLabel: string;
  currentLabel: string;
  upcomingLabel: string;
}) {
  if (state === "passed") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-teal/15 text-teal",
          LABEL_CLASS,
        )}
      >
        <Check size={12} />
        {passedLabel}
      </span>
    );
  }
  if (state === "current") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-purple/15 text-purple-soft",
          LABEL_CLASS,
        )}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-purple animate-pulse" />
        {currentLabel}
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-muted/15 text-muted",
        LABEL_CLASS,
      )}
    >
      {upcomingLabel}
    </span>
  );
}

function StageDateRow({
  stage,
  state,
  onEditCompletedAt,
  onEditStartedAt,
  t,
}: {
  stage: PipelineStage;
  state: StageState;
  onEditCompletedAt: (iso: string) => void;
  onEditStartedAt: (iso: string) => void;
  t: TFunction;
}) {
  if (state === "upcoming") return null;

  const rowClass = "inline-flex items-center gap-1.5 text-sm text-muted";
  const labelClass = "text-muted";
  const dateTriggerClass =
    "text-primary border-b border-dashed border-current cursor-pointer hover:text-primary";
  const timeTriggerClass =
    "text-primary border-b border-dashed border-current cursor-pointer hover:text-primary";
  const timePlaceholderClass =
    "text-muted border-b border-dashed border-current cursor-pointer hover:text-primary";

  if (state === "passed" && stage.completedAt) {
    return (
      <span className={rowClass}>
        <Calendar size={14} className="flex-shrink-0 text-muted" />
        <span className={labelClass}>
          {t("board:jobView.pipeline.completedOnLabel")}
        </span>
        <DatePicker
          date={stage.completedAt}
          onChange={onEditCompletedAt}
          disableFutureDates
        >
          <span className={dateTriggerClass}>
            {format(new Date(stage.completedAt), "MMM d, yyyy", {
              locale: getDateLocale(),
            })}
          </span>
        </DatePicker>
      </span>
    );
  }

  if (state === "current") {
    if (stage.startedAt) {
      const startedDate = new Date(stage.startedAt);
      const isFuture = startedDate.getTime() > Date.now();
      const labelKey = isFuture
        ? "board:jobView.pipeline.scheduledForLabel"
        : "board:jobView.pipeline.startedOnLabel";
      const showTime = hasExplicitTime(stage.startedAt);
      const formattedDate = format(startedDate, "MMM d, yyyy", {
        locale: getDateLocale(),
      });
      const formattedTime = showTime
        ? format(startedDate, "HH:mm", { locale: getDateLocale() })
        : null;
      const atSeparator = t("board:jobView.pipeline.dateTimeAtSeparator");
      const dateTrigger = (
        <DatePicker
          date={stage.startedAt}
          onChange={onEditStartedAt}
          preserveTime
        >
          <span className={dateTriggerClass}>{formattedDate}</span>
        </DatePicker>
      );
      const timeTrigger = (
        <TimePicker date={stage.startedAt} onChange={onEditStartedAt}>
          <span
            className={formattedTime ? timeTriggerClass : timePlaceholderClass}
          >
            {formattedTime ?? "--:--"}
          </span>
        </TimePicker>
      );
      return (
        <>
          <div className="flex flex-col gap-1.5 md:hidden">
            <span className={rowClass}>
              <Calendar size={14} className="flex-shrink-0 text-muted" />
              <span className={labelClass}>{t(labelKey)}</span>
              {dateTrigger}
            </span>
            <span className={rowClass}>
              <Clock size={14} className="flex-shrink-0 text-muted" />
              <span className={labelClass}>{atSeparator}</span>
              {timeTrigger}
            </span>
          </div>
          <span className={cn(rowClass, "hidden md:inline-flex")}>
            <Calendar size={14} className="flex-shrink-0 text-muted" />
            <span className={labelClass}>{t(labelKey)}</span>
            {dateTrigger}
            <span className={labelClass}>{atSeparator}</span>
            {timeTrigger}
          </span>
        </>
      );
    }
    return (
      <span className={rowClass}>
        <Calendar size={14} className="flex-shrink-0 text-muted" />
        <DatePicker
          date={new Date().toISOString()}
          onChange={onEditStartedAt}
        >
          <span
            className={cn(
              "italic text-muted border-b border-dashed border-current cursor-pointer hover:text-primary",
            )}
          >
            {t("board:jobView.pipeline.noDateSet")}
          </span>
        </DatePicker>
      </span>
    );
  }

  return null;
}

function DetailContent({
  stage,
  state,
  canReopen,
  onMarkComplete,
  onReopen,
  onRename,
  onEditCompletedAt,
  onEditStartedAt,
  onEditNotes,
  onDelete,
  t,
}: {
  stage: PipelineStage;
  state: StageState;
  canReopen: boolean;
  onMarkComplete: () => void;
  onReopen: () => void;
  onRename: (name: string) => void;
  onEditCompletedAt: (iso: string) => void;
  onEditStartedAt: (iso: string) => void;
  onEditNotes: (notes: string) => void;
  onDelete: () => void;
  t: TFunction;
}) {
  return (
    <div className="bg-overlay rounded-lg p-4 flex flex-col gap-3 w-full min-w-0">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <StatusBadge
          state={state}
          passedLabel={t("board:jobView.pipeline.passedBadge")}
          currentLabel={t("board:jobView.pipeline.currentStageBadge")}
          upcomingLabel={t("board:jobView.pipeline.upcomingBadge")}
        />
        <div className="flex items-center gap-2">
          {state === "current" && (
            <>
              <Button
                type="button"
                size="sm"
                onClick={onMarkComplete}
                className="hidden md:inline-flex"
              >
                {t("board:jobView.pipeline.markComplete")}
              </Button>
              <button
                type="button"
                onClick={onMarkComplete}
                aria-label={t("board:jobView.pipeline.markComplete")}
                className="inline-flex md:hidden items-center justify-center rounded-md p-1 bg-transparent border-0 text-muted hover:text-purple-soft transition-colors cursor-pointer"
              >
                <Check size={16} />
              </button>
            </>
          )}
          {state === "passed" && canReopen && (
            <>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={onReopen}
                className="hidden md:inline-flex"
              >
                {t("board:jobView.pipeline.reopen")}
              </Button>
              <button
                type="button"
                onClick={onReopen}
                aria-label={t("board:jobView.pipeline.reopenAria")}
                className="inline-flex md:hidden items-center justify-center rounded-md p-1 bg-transparent border-0 text-muted hover:text-purple-soft transition-colors cursor-pointer"
              >
                <RotateCcw size={16} />
              </button>
            </>
          )}
          <DeleteButton
            ariaLabel={t("board:jobView.pipeline.deleteStageAria")}
            onConfirm={onDelete}
          />
        </div>
      </div>
      <EditableStageName
        name={stage.name}
        onRename={onRename}
        editAria={t("board:jobView.pipeline.editNameAria")}
      />
      {state !== "upcoming" && (
        <StageDateRow
          stage={stage}
          state={state}
          onEditCompletedAt={onEditCompletedAt}
          onEditStartedAt={onEditStartedAt}
          t={t}
        />
      )}
      <NotesField
        stageId={stage.id}
        initialValue={stage.notes ?? ""}
        placeholder={t("board:jobView.pipeline.addNotes")}
        notesPlaceholder={t("board:jobView.pipeline.notesPlaceholder")}
        saveLabel={t("buttons.save")}
        cancelLabel={t("buttons.cancel")}
        onSave={onEditNotes}
      />
    </div>
  );
}

function EditableStageName({
  name,
  onRename,
  editAria,
}: {
  name: string;
  onRename: (name: string) => void;
  editAria: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);

  useEffect(() => {
    if (!editing) setDraft(name);
  }, [name, editing]);

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== name) {
      onRename(trimmed);
    }
    setEditing(false);
  };

  const cancel = () => {
    setDraft(name);
    setEditing(false);
  };

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancel();
    }
  };

  if (editing) {
    return (
      <Input
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={handleKey}
        aria-label={editAria}
        className="text-xl h-auto py-1"
      />
    );
  }
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="bg-transparent border-0 p-0 cursor-text text-left text-xl font-medium text-primary hover:text-secondary transition-colors"
      >
        {name}
      </button>
      <button
        type="button"
        onClick={() => setEditing(true)}
        aria-label={editAria}
        className="text-muted hover:text-primary transition-colors bg-transparent border-0 p-0.5 cursor-pointer"
      >
        <Pencil size={14} />
      </button>
    </div>
  );
}

function NotesField({
  stageId,
  initialValue,
  placeholder,
  notesPlaceholder,
  saveLabel,
  cancelLabel,
  onSave,
}: {
  stageId: string;
  initialValue: string;
  placeholder: string;
  notesPlaceholder: string;
  saveLabel: string;
  cancelLabel: string;
  onSave: (notes: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(initialValue);
  const lastStageIdRef = useRef(stageId);

  useEffect(() => {
    if (lastStageIdRef.current !== stageId) {
      lastStageIdRef.current = stageId;
      setEditing(false);
      setDraft(initialValue);
    }
  }, [stageId, initialValue]);

  const overLimit = draft.length > NOTES_MAX;

  const save = () => {
    if (overLimit) return;
    if (draft !== initialValue) onSave(draft);
    setEditing(false);
  };

  const cancel = () => {
    setDraft(initialValue);
    setEditing(false);
  };

  const handleKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      save();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancel();
    }
  };

  if (editing) {
    return (
      <div className="flex flex-col gap-2 min-w-0">
        <Textarea
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKey}
          placeholder={notesPlaceholder}
          maxLength={NOTES_MAX}
          className="bg-background border border-border focus-within:border-border-hover rounded-md min-h-[120px]"
        />
        <div className="flex items-center gap-2">
          <Button type="button" size="sm" onClick={save} disabled={overLimit}>
            {saveLabel}
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={cancel}>
            {cancelLabel}
          </Button>
        </div>
      </div>
    );
  }

  const isEmpty = initialValue.trim().length === 0;
  const startEditing = () => {
    setDraft(initialValue);
    setEditing(true);
  };
  return (
    <button
      type="button"
      onClick={startEditing}
      className={cn(
        "text-left bg-transparent border-0 cursor-pointer w-fit text-sm whitespace-pre-wrap rounded-md -mx-2 px-2 py-1.5 transition-colors",
        isEmpty
          ? "text-muted italic hover:text-secondary"
          : "text-secondary hover:text-primary",
      )}
    >
      {isEmpty ? placeholder : initialValue}
    </button>
  );
}

function DeleteButton({
  ariaLabel,
  onConfirm,
}: {
  ariaLabel: string;
  onConfirm: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleClick = () => {
    if (!confirming) {
      setConfirming(true);
      timeoutRef.current = setTimeout(() => {
        setConfirming(false);
        timeoutRef.current = null;
      }, 3000);
      return;
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setConfirming(false);
    onConfirm();
  };

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleClick}
        aria-label={ariaLabel}
        className={cn(
          "inline-flex items-center justify-center rounded-md transition-colors bg-transparent cursor-pointer",
          confirming
            ? "text-coral border border-coral p-1"
            : "text-muted hover:text-coral border-0 p-1",
        )}
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

function EmptyState({
  title,
  hint,
  addLabel,
  isAdding,
  placeholder,
  onStartAdd,
  onCancelAdd,
  onSubmitAdd,
}: {
  title: string;
  hint: string;
  addLabel: string;
  isAdding: boolean;
  placeholder: string;
  onStartAdd: () => void;
  onCancelAdd: () => void;
  onSubmitAdd: (name: string) => void;
}): ReactNode {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center w-full h-[400px] justify-center">
      <Workflow size={28} className="text-muted" />
      <p className="text-sm text-primary font-medium">{title}</p>
      <p className="text-xs text-muted max-w-xs">{hint}</p>
      <div className="mt-2">
        {isAdding ? (
          <InlineAddInput
            placeholder={placeholder}
            onCancel={onCancelAdd}
            onSubmit={onSubmitAdd}
          />
        ) : (
          <Button type="button" onClick={onStartAdd}>
            <Plus size={14} />
            {addLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
