import { useState, type KeyboardEvent, type ReactNode } from "react";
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
import { motion } from "framer-motion";
import { Check, GripVertical, Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useT } from "@/i18n/hooks";
import { cn } from "@/lib/utils";
import type { PipelineStage } from "@/pages/Board/types";
import {
  STEPPER_LABEL_CLASS,
  connectorClassH,
  deriveState,
  isValidStageOrder,
  type StageState,
} from "../../helpers";

interface StepperProps {
  pipeline: PipelineStage[];
  currentStageId: string | null;
  selectedStageId: string | null;
  isAddingInline: boolean;
  onSelectStage: (stageId: string) => void;
  onReorder: (nextPipeline: PipelineStage[]) => void;
  onStartAdd: () => void;
  onCancelAdd: () => void;
  onSubmitAdd: (name: string) => void;
}

export function Stepper({
  pipeline,
  currentStageId,
  selectedStageId,
  isAddingInline,
  onSelectStage,
  onReorder,
  onStartAdd,
  onCancelAdd,
  onSubmitAdd,
}: StepperProps) {
  const { t } = useT(["common", "board"]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
  );

  const stageIds = pipeline.map((s) => s.id);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const fromIndex = stageIds.indexOf(String(active.id));
    const toIndex = stageIds.indexOf(String(over.id));
    if (fromIndex === -1 || toIndex === -1) return;
    const nextPipeline = arrayMove(pipeline, fromIndex, toIndex);
    if (!isValidStageOrder(nextPipeline, currentStageId)) return;
    onReorder(nextPipeline);
  };

  return (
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
                  onSelect={() => onSelectStage(stage.id)}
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
              onStart={onStartAdd}
              onCancel={onCancelAdd}
              onSubmit={onSubmitAdd}
            />
          </ol>
        </SortableContext>
      </DndContext>
    </ScrollableStepper>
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

export function InlineAddInput({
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
