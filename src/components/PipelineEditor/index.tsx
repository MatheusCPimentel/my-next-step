import {
  useEffect,
  useLayoutEffect,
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
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { format } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { Check, GripVertical, Pencil, Plus, Workflow, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { HistoryDateEditor } from "@/components/JobDialog/components/HistoryDateEditor";
import { useT } from "@/i18n/hooks";
import { cn, genId } from "@/lib/utils";
import type { PipelineStage } from "@/pages/Board/types";

interface PipelineEditorProps {
  pipeline: PipelineStage[];
  currentStageId: string | null;
  onChange: (next: {
    pipeline: PipelineStage[];
    currentStageId: string | null;
  }) => void;
}

type StageState = "passed" | "current" | "upcoming";

const LABEL_CLASS = "text-[10px] uppercase tracking-wide font-bold";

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
}: PipelineEditorProps) {
  const { t } = useT(["common", "board"]);

  const [selectedStageId, setSelectedStageId] = useState<string | null>(() =>
    computeInitialSelection(pipeline, currentStageId),
  );
  const [expandedId, setExpandedId] = useState<string | null>(() =>
    computeInitialSelection(pipeline, currentStageId),
  );
  const [isAddingInline, setIsAddingInline] = useState(false);

  useEffect(() => {
    if (selectedStageId && !pipeline.some((s) => s.id === selectedStageId)) {
      const fallback = computeInitialSelection(pipeline, currentStageId);
      setSelectedStageId(fallback);
      setExpandedId(fallback);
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

  const handleToggleExpanded = (stageId: string) => {
    setSelectedStageId(stageId);
    setExpandedId((prev) => (prev === stageId ? null : stageId));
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
    setExpandedId(newStage.id);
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

  const editStageDate = (stageId: string, iso: string) => {
    const nextPipeline = pipeline.map((s) =>
      s.id === stageId ? { ...s, completedAt: iso } : s,
    );
    onChange({ pipeline: nextPipeline, currentStageId });
  };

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
    <div className="flex flex-col gap-4 w-full">
      {/* Mobile vertical timeline */}
      <div className="md:hidden">
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <SortableContext
            items={stageIds}
            strategy={verticalListSortingStrategy}
          >
            <ol className="flex flex-col">
              {pipeline.map((stage, index) => {
                const state = deriveState(stage, currentStageId);
                const nextStage = pipeline[index + 1];
                const nextState = nextStage
                  ? deriveState(nextStage, currentStageId)
                  : null;
                return (
                  <MobileRow
                    key={stage.id}
                    stage={stage}
                    state={state}
                    index={index}
                    nextState={nextState}
                    isLast={index === pipeline.length - 1}
                    isExpanded={expandedId === stage.id}
                    onToggle={() => handleToggleExpanded(stage.id)}
                    onMarkComplete={() => markComplete(stage.id)}
                    onRename={(name) => renameStage(stage.id, name)}
                    onEditDate={(iso) => editStageDate(stage.id, iso)}
                    onEditNotes={(notes) => editStageNotes(stage.id, notes)}
                    onDelete={() => deleteStage(stage.id)}
                    t={t}
                  />
                );
              })}
            </ol>
          </SortableContext>
        </DndContext>
        <div className="mt-3">
          <MobileAddRow
            isAdding={isAddingInline}
            placeholder={t("board:jobView.pipeline.addStagePlaceholder")}
            addLabel={t("board:jobView.pipeline.addStage")}
            onStart={() => setIsAddingInline(true)}
            onCancel={() => setIsAddingInline(false)}
            onSubmit={(name) => {
              addStage(name);
              setIsAddingInline(false);
            }}
          />
        </div>
      </div>

      {/* Desktop horizontal stepper + detail panel */}
      <div className="hidden md:block w-full">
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
                    <DesktopStepperNode
                      key={stage.id}
                      stage={stage}
                      state={state}
                      index={index}
                      isSelected={selectedStageId === stage.id}
                      nextState={nextState}
                      isLast={index === pipeline.length - 1}
                      onSelect={() => handleSelect(stage.id)}
                      reorderAria={t(
                        "board:jobView.pipeline.reorderStageAria",
                      )}
                      currentLabel={t("board:jobView.pipeline.currentLabel")}
                      stageLabel={t("board:jobView.pipeline.stageNumber", {
                        n: String(index + 1),
                      })}
                    />
                  );
                })}
                <DesktopAddNode
                  isAdding={isAddingInline}
                  placeholder={t(
                    "board:jobView.pipeline.addStagePlaceholder",
                  )}
                  addAria={t("board:jobView.pipeline.addStage")}
                  hasPrevious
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
          <div className="border-t border-border pt-5 mt-4 w-full">
            <DetailPanel
              stage={selectedStage}
              state={deriveState(selectedStage, currentStageId)}
              onMarkComplete={() => markComplete(selectedStage.id)}
              onRename={(name) => renameStage(selectedStage.id, name)}
              onEditDate={(iso) => editStageDate(selectedStage.id, iso)}
              onEditNotes={(notes) => editStageNotes(selectedStage.id, notes)}
              onDelete={() => deleteStage(selectedStage.id)}
              t={t}
            />
          </div>
        )}
      </div>
    </div>
  );
}

type TFunction = ReturnType<typeof useT>["t"];

function ScrollableStepper({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hasOverflow, setHasOverflow] = useState(false);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      setHasOverflow(el.scrollWidth > el.clientWidth + 1);
    };
    measure();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      const inner = el.firstElementChild;
      if (inner) ro.observe(inner);
      return () => ro.disconnect();
    }
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <div className="relative w-full">
      <div ref={containerRef} className="overflow-x-auto pt-6 pb-2">
        {children}
      </div>
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-surface to-transparent transition-opacity",
          hasOverflow ? "opacity-100" : "opacity-0",
        )}
      />
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-surface to-transparent transition-opacity",
          hasOverflow ? "opacity-100" : "opacity-0",
        )}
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
          "relative w-8 h-8 rounded-full bg-purple flex items-center justify-center",
          selectedRing,
        )}
      >
        <Check size={16} className="text-primary" />
      </span>
    );
  }
  if (state === "current") {
    return (
      <span
        className={cn(
          "relative w-10 h-10 rounded-full border-2 border-purple bg-purple/15 flex items-center justify-center",
          selectedRing,
        )}
      >
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-full ring-2 ring-purple/40"
          animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
        />
        <span className="text-sm text-purple-soft font-medium">
          {index + 1}
        </span>
      </span>
    );
  }
  return (
    <span
      className={cn(
        "relative w-8 h-8 rounded-full border border-dashed border-muted bg-transparent flex items-center justify-center",
        selectedRing,
      )}
    >
      <span className="text-xs text-muted">{index + 1}</span>
    </span>
  );
}

function connectorClassH(from: StageState, to: StageState) {
  if (from === "passed" && to === "passed") return "bg-purple";
  if (from === "passed" && to === "current")
    return "bg-gradient-to-r from-purple via-purple to-border";
  return "bg-border";
}

function connectorClassV(from: StageState, to: StageState) {
  if (from === "passed" && to === "passed") return "bg-purple";
  if (from === "passed" && to === "current")
    return "bg-gradient-to-b from-purple via-purple to-border";
  return "bg-border";
}

function DesktopStepperNode({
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
      <div className="flex flex-col items-center gap-2 px-1 min-w-[110px]">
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
            <StageCircle
              state={state}
              index={index}
              isSelected={isSelected}
            />
          </button>
        </div>
        <div className="flex flex-col items-center gap-0.5 text-center max-w-[120px]">
          <span className={cn(LABEL_CLASS, labelToneClass)}>{labelText}</span>
          <span className={cn(nameClass, "leading-tight")}>{stage.name}</span>
        </div>
      </div>
      {!isLast && nextState && (
        <div className="flex items-center h-10 px-1">
          <span
            aria-hidden
            className={cn("h-px w-12", connectorClassH(state, nextState))}
          />
        </div>
      )}
    </li>
  );
}

function DesktopAddNode({
  isAdding,
  placeholder,
  addAria,
  hasPrevious,
  onStart,
  onCancel,
  onSubmit,
}: {
  isAdding: boolean;
  placeholder: string;
  addAria: string;
  hasPrevious: boolean;
  onStart: () => void;
  onCancel: () => void;
  onSubmit: (name: string) => void;
}) {
  const { t } = useT("common");
  return (
    <li className="flex items-start flex-shrink-0">
      {hasPrevious && (
        <div className="flex items-center h-10 px-1">
          <span aria-hidden className="h-px w-12 bg-border" />
        </div>
      )}
      <div className="flex flex-col items-center gap-2 px-1">
        <div className="h-10 flex items-center gap-1">
          {!isAdding ? (
            <button
              type="button"
              onClick={onStart}
              aria-label={addAria}
              className="w-8 h-8 rounded-full border border-dashed border-muted bg-transparent flex items-center justify-center text-muted hover:text-primary hover:border-primary transition-colors cursor-pointer"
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
      className="h-9 w-48 text-sm"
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
      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-teal/15 text-teal">
        <Check size={12} />
        {passedLabel}
      </span>
    );
  }
  if (state === "current") {
    return (
      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-purple/15 text-purple-soft">
        <span className="relative inline-flex w-2 h-2">
          <motion.span
            className="absolute inset-0 rounded-full bg-purple-soft"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
        {currentLabel}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-overlay text-muted">
      {upcomingLabel}
    </span>
  );
}

function StageDateRow({
  stage,
  state,
  onEditDate,
  t,
}: {
  stage: PipelineStage;
  state: StageState;
  onEditDate: (iso: string) => void;
  t: TFunction;
}) {
  if (state === "upcoming") return null;

  if (state === "passed" && stage.completedAt) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted">
        <span>
          {t("board:jobView.pipeline.completedOn", {
            date: format(new Date(stage.completedAt), "MMM d, yyyy"),
          })}
        </span>
        <HistoryDateEditor
          date={stage.completedAt}
          onChange={onEditDate}
          triggerLabel={t("board:jobView.editDate")}
          disableFutureDates
        />
      </div>
    );
  }

  if (state === "current") {
    return (
      <div className="flex items-center gap-2 text-sm text-muted">
        <HistoryDateEditor
          date={new Date().toISOString()}
          onChange={onEditDate}
          triggerLabel={t("board:jobView.pipeline.setDate")}
        />
      </div>
    );
  }

  return null;
}

function DetailPanel({
  stage,
  state,
  onMarkComplete,
  onRename,
  onEditDate,
  onEditNotes,
  onDelete,
  t,
}: {
  stage: PipelineStage;
  state: StageState;
  onMarkComplete: () => void;
  onRename: (name: string) => void;
  onEditDate: (iso: string) => void;
  onEditNotes: (notes: string) => void;
  onDelete: () => void;
  t: TFunction;
}) {
  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 flex-wrap">
          <StatusBadge
            state={state}
            passedLabel={t("board:jobView.pipeline.passed")}
            currentLabel={t("board:jobView.pipeline.current")}
            upcomingLabel={t("board:jobView.pipeline.upcoming")}
          />
          <StageDateRow
            stage={stage}
            state={state}
            onEditDate={onEditDate}
            t={t}
          />
        </div>
        {state === "current" && (
          <Button type="button" onClick={onMarkComplete}>
            {t("board:jobView.pipeline.markComplete")}
          </Button>
        )}
      </div>
      <EditableStageName
        name={stage.name}
        onRename={onRename}
        editAria={t("board:jobView.pipeline.editNameAria")}
      />
      <NotesField
        stageId={stage.id}
        initialValue={stage.notes ?? ""}
        placeholder={t("board:jobView.pipeline.addNotes")}
        notesPlaceholder={t("board:jobView.pipeline.notesPlaceholder")}
        saveLabel={t("buttons.save")}
        cancelLabel={t("buttons.cancel")}
        onSave={onEditNotes}
      />
      <div className="flex items-center justify-end">
        <DeleteButton
          deleteLabel={t("board:jobView.pipeline.deleteAction")}
          confirmLabel={t("board:jobView.pipeline.deleteConfirm")}
          ariaLabel={t("board:jobView.pipeline.deleteStageAria")}
          onConfirm={onDelete}
        />
      </div>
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
        className="text-2xl h-auto py-1"
      />
    );
  }
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="bg-transparent border-0 p-0 cursor-text text-left text-2xl font-medium text-primary hover:text-secondary transition-colors"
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

  const save = () => {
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
      <div className="flex flex-col gap-2">
        <Textarea
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKey}
          placeholder={notesPlaceholder}
          className="min-h-[88px] bg-overlay border border-border focus-within:border-border-hover"
        />
        <div className="flex items-center gap-2">
          <Button type="button" size="sm" onClick={save}>
            {saveLabel}
          </Button>
          <button
            type="button"
            onClick={cancel}
            aria-label={cancelLabel}
            className="text-muted hover:text-primary transition-colors bg-transparent border-0 p-1 cursor-pointer"
          >
            <X size={14} />
          </button>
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
        "text-left bg-transparent border-0 p-0 cursor-text w-full text-sm whitespace-pre-wrap",
        isEmpty ? "text-muted italic" : "text-muted",
      )}
    >
      {isEmpty ? placeholder : initialValue}
    </button>
  );
}

function DeleteButton({
  deleteLabel,
  confirmLabel,
  ariaLabel,
  onConfirm,
}: {
  deleteLabel: string;
  confirmLabel: string;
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
    <Button
      type="button"
      variant="outline"
      onClick={handleClick}
      aria-label={ariaLabel}
      className={
        confirming
          ? "border-coral text-coral hover:text-coral hover:border-coral"
          : ""
      }
    >
      {confirming ? confirmLabel : deleteLabel}
    </Button>
  );
}

function MobileRow({
  stage,
  state,
  index,
  nextState,
  isLast,
  isExpanded,
  onToggle,
  onMarkComplete,
  onRename,
  onEditDate,
  onEditNotes,
  onDelete,
  t,
}: {
  stage: PipelineStage;
  state: StageState;
  index: number;
  nextState: StageState | null;
  isLast: boolean;
  isExpanded: boolean;
  onToggle: () => void;
  onMarkComplete: () => void;
  onRename: (name: string) => void;
  onEditDate: (iso: string) => void;
  onEditNotes: (notes: string) => void;
  onDelete: () => void;
  t: TFunction;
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
  const labelText =
    state === "current"
      ? t("board:jobView.pipeline.currentLabel")
      : t("board:jobView.pipeline.stageNumber", {
          n: String(index + 1),
        });

  const nameClass =
    state === "current"
      ? "text-primary text-sm font-medium"
      : state === "passed"
        ? "text-secondary text-sm"
        : "text-muted text-sm";

  return (
    <li ref={setNodeRef} style={style} className="relative">
      <div className="flex gap-3 items-start">
        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isExpanded}
            className="bg-transparent border-0 p-0 cursor-pointer"
          >
            <StageCircle
              state={state}
              index={index}
              isSelected={isExpanded}
            />
          </button>
          {!isLast && nextState && (
            <span
              aria-hidden
              className={cn(
                "w-px flex-1 min-h-[24px] my-1",
                connectorClassV(state, nextState),
              )}
            />
          )}
        </div>
        <div className="flex flex-col flex-1 pb-3 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={isExpanded}
              className="flex flex-col items-start gap-0.5 text-left bg-transparent border-0 p-0 cursor-pointer flex-1 min-w-0"
            >
              <span className={cn(LABEL_CLASS, labelToneClass)}>
                {labelText}
              </span>
              <span className={cn(nameClass, "leading-tight")}>
                {stage.name}
              </span>
            </button>
            {isExpanded && (
              <button
                type="button"
                aria-label={t("board:jobView.pipeline.reorderStageAria")}
                className="text-muted hover:text-primary transition-colors bg-transparent border-0 p-1 cursor-grab touch-none"
                {...attributes}
                {...listeners}
              >
                <GripVertical size={14} />
              </button>
            )}
          </div>
          <AnimatePresence initial={false}>
            {isExpanded && (
              <motion.div
                key="content"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="pt-3 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <StatusBadge
                        state={state}
                        passedLabel={t("board:jobView.pipeline.passed")}
                        currentLabel={t("board:jobView.pipeline.current")}
                        upcomingLabel={t("board:jobView.pipeline.upcoming")}
                      />
                      <StageDateRow
                        stage={stage}
                        state={state}
                        onEditDate={onEditDate}
                        t={t}
                      />
                    </div>
                    {state === "current" && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={onMarkComplete}
                      >
                        {t("board:jobView.pipeline.markComplete")}
                      </Button>
                    )}
                  </div>
                  <EditableStageName
                    name={stage.name}
                    onRename={onRename}
                    editAria={t("board:jobView.pipeline.editNameAria")}
                  />
                  <NotesField
                    stageId={stage.id}
                    initialValue={stage.notes ?? ""}
                    placeholder={t("board:jobView.pipeline.addNotes")}
                    notesPlaceholder={t(
                      "board:jobView.pipeline.notesPlaceholder",
                    )}
                    saveLabel={t("buttons.save")}
                    cancelLabel={t("buttons.cancel")}
                    onSave={onEditNotes}
                  />
                  <div className="flex items-center justify-end">
                    <DeleteButton
                      deleteLabel={t("board:jobView.pipeline.deleteAction")}
                      confirmLabel={t(
                        "board:jobView.pipeline.deleteConfirm",
                      )}
                      ariaLabel={t("board:jobView.pipeline.deleteStageAria")}
                      onConfirm={onDelete}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </li>
  );
}

function MobileAddRow({
  isAdding,
  placeholder,
  addLabel,
  onStart,
  onCancel,
  onSubmit,
}: {
  isAdding: boolean;
  placeholder: string;
  addLabel: string;
  onStart: () => void;
  onCancel: () => void;
  onSubmit: (name: string) => void;
}) {
  const { t } = useT("common");
  if (!isAdding) {
    return (
      <button
        type="button"
        onClick={onStart}
        className="inline-flex items-center gap-3 text-sm text-purple-soft hover:text-purple-mid transition-colors bg-transparent border-0 p-0 cursor-pointer"
      >
        <span className="w-8 h-8 rounded-full border border-dashed border-muted bg-transparent flex items-center justify-center">
          <Plus size={14} />
        </span>
        {addLabel}
      </button>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <span className="w-8 h-8 rounded-full border border-dashed border-muted bg-transparent flex items-center justify-center text-muted">
        <Plus size={14} />
      </span>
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
    <div className="flex flex-col items-center gap-3 py-10 text-center w-full">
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
