import { useState, type KeyboardEvent } from "react";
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
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { format } from "date-fns";
import { Check, GripVertical, Workflow, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/ConfirmationModal";
import { SectionLabel } from "@/components/SectionLabel";
import { HistoryDateEditor } from "@/components/JobDialog/components/HistoryDateEditor";
import { useT } from "@/i18n/hooks";
import { genId } from "@/lib/utils";
import type { PipelineStage } from "@/pages/Board/types";

interface PipelineEditorProps {
  pipeline: PipelineStage[];
  currentStageId: string | null;
  onChange: (next: {
    pipeline: PipelineStage[];
    currentStageId: string | null;
  }) => void;
}

type StageState = "completed" | "current" | "future";

interface OrderedStage {
  stage: PipelineStage;
  state: StageState;
  displayIndex: number;
}

function deriveOrder(
  pipeline: PipelineStage[],
  currentStageId: string | null,
): OrderedStage[] {
  const completed: PipelineStage[] = [];
  const future: PipelineStage[] = [];
  let current: PipelineStage | null = null;
  for (const stage of pipeline) {
    if (stage.completedAt) {
      completed.push(stage);
    } else if (stage.id === currentStageId) {
      current = stage;
    } else {
      future.push(stage);
    }
  }
  const result: OrderedStage[] = [];
  let i = 0;
  for (const stage of completed) {
    result.push({ stage, state: "completed", displayIndex: i++ });
  }
  if (current) {
    result.push({ stage: current, state: "current", displayIndex: i++ });
  }
  for (const stage of future) {
    result.push({ stage, state: "future", displayIndex: i++ });
  }
  return result;
}

export function PipelineEditor({
  pipeline,
  currentStageId,
  onChange,
}: PipelineEditorProps) {
  const { t } = useT(["common", "board"]);
  const [newStageName, setNewStageName] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 5 },
    }),
  );

  const ordered = deriveOrder(pipeline, currentStageId);
  const orderedPipeline = ordered.map((o) => o.stage);

  const futureIds = ordered
    .filter((o) => o.state === "future")
    .map((o) => o.stage.id);

  const pendingDeleteStage = pendingDeleteId
    ? pipeline.find((s) => s.id === pendingDeleteId)
    : null;

  const markComplete = (stageId: string) => {
    const nowIso = new Date().toISOString();
    const nextPipeline = pipeline.map((s) =>
      s.id === stageId ? { ...s, completedAt: nowIso } : s,
    );
    const nextOrder = deriveOrder(nextPipeline, stageId);
    const completedIndex = nextOrder.findIndex((o) => o.stage.id === stageId);
    const nextStage = nextOrder
      .slice(completedIndex + 1)
      .find((o) => o.state !== "completed");
    onChange({
      pipeline: nextPipeline,
      currentStageId: nextStage ? nextStage.stage.id : null,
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
  };

  const renameStage = (stageId: string, newName: string) => {
    const stage = pipeline.find((s) => s.id === stageId);
    if (!stage || stage.completedAt || stage.id === currentStageId) return;
    const trimmed = newName.trim();
    if (!trimmed) return;
    const nextPipeline = pipeline.map((s) =>
      s.id === stageId ? { ...s, name: trimmed } : s,
    );
    onChange({ pipeline: nextPipeline, currentStageId });
  };

  const deleteStage = (stageId: string) => {
    const stage = pipeline.find((s) => s.id === stageId);
    if (!stage || stage.completedAt || stage.id === currentStageId) return;
    const nextPipeline = pipeline.filter((s) => s.id !== stageId);
    onChange({ pipeline: nextPipeline, currentStageId });
  };

  const reorderStages = (activeId: string, overId: string) => {
    if (activeId === overId) return;
    if (!futureIds.includes(activeId) || !futureIds.includes(overId)) return;
    const fromIndex = futureIds.indexOf(activeId);
    const toIndex = futureIds.indexOf(overId);
    const nextFuture = arrayMove(
      futureIds.map((id) => pipeline.find((s) => s.id === id)!),
      fromIndex,
      toIndex,
    );
    const completedAndCurrent = orderedPipeline.filter(
      (s) => !futureIds.includes(s.id),
    );
    onChange({
      pipeline: [...completedAndCurrent, ...nextFuture],
      currentStageId,
    });
  };

  const editStageDate = (stageId: string, iso: string) => {
    const stage = pipeline.find((s) => s.id === stageId);
    if (!stage || !stage.completedAt) return;
    const nextPipeline = pipeline.map((s) =>
      s.id === stageId ? { ...s, completedAt: iso } : s,
    );
    onChange({ pipeline: nextPipeline, currentStageId });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    reorderStages(String(active.id), String(over.id));
  };

  const handleAddSubmit = () => {
    addStage(newStageName);
    setNewStageName("");
  };

  const handleAddKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddSubmit();
    }
  };

  const startRename = (stage: PipelineStage) => {
    setRenamingId(stage.id);
    setRenameDraft(stage.name);
  };

  const commitRename = () => {
    if (renamingId) {
      renameStage(renamingId, renameDraft);
    }
    setRenamingId(null);
    setRenameDraft("");
  };

  const cancelRename = () => {
    setRenamingId(null);
    setRenameDraft("");
  };

  const handleRenameKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitRename();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancelRename();
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {ordered.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <Workflow size={20} className="text-muted" />
          <p className="text-sm text-secondary">
            {t("board:jobView.pipeline.emptyTitle")}
          </p>
          <p className="text-xs text-muted">
            {t("board:jobView.pipeline.emptyHint")}
          </p>
        </div>
      ) : (
        <ol className="relative">
          <span
            aria-hidden
            className="absolute left-[11px] top-4 bottom-3 w-px bg-border"
          />
          {ordered.map(({ stage, state, displayIndex }) => {
            if (state === "completed") {
              return (
                <CompletedRow
                  key={stage.id}
                  stage={stage}
                  displayIndex={displayIndex}
                  editLabel={t("board:jobView.editDate")}
                  numberLabel={t("board:jobView.pipeline.stageNumber", {
                    n: String(displayIndex + 1),
                  })}
                  onDateChange={(iso) => editStageDate(stage.id, iso)}
                />
              );
            }
            if (state === "current") {
              return (
                <CurrentRow
                  key={stage.id}
                  stage={stage}
                  displayIndex={displayIndex}
                  numberLabel={t("board:jobView.pipeline.stageNumber", {
                    n: String(displayIndex + 1),
                  })}
                  markCompleteLabel={t("board:jobView.pipeline.markComplete")}
                  onMarkComplete={() => markComplete(stage.id)}
                />
              );
            }
            return null;
          })}
          {futureIds.length > 0 && (
            <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
              <SortableContext
                items={futureIds}
                strategy={verticalListSortingStrategy}
              >
                {ordered
                  .filter((o) => o.state === "future")
                  .map(({ stage, displayIndex }) => (
                    <FutureRow
                      key={stage.id}
                      stage={stage}
                      displayIndex={displayIndex}
                      numberLabel={t("board:jobView.pipeline.stageNumber", {
                        n: String(displayIndex + 1),
                      })}
                      reorderAria={t(
                        "board:jobView.pipeline.reorderStageAria",
                      )}
                      deleteAria={t("board:jobView.pipeline.deleteStageAria")}
                      renameAria={t("board:jobView.pipeline.renameStageAria")}
                      isRenaming={renamingId === stage.id}
                      renameDraft={renameDraft}
                      onRenameDraftChange={setRenameDraft}
                      onStartRename={() => startRename(stage)}
                      onCommitRename={commitRename}
                      onRenameKeyDown={handleRenameKeyDown}
                      onRequestDelete={() => setPendingDeleteId(stage.id)}
                    />
                  ))}
              </SortableContext>
            </DndContext>
          )}
        </ol>
      )}

      <div className="flex items-center gap-2">
        <Input
          value={newStageName}
          onChange={(e) => setNewStageName(e.target.value)}
          onKeyDown={handleAddKeyDown}
          placeholder={t("board:jobView.pipeline.addStagePlaceholder")}
          className="flex-1"
        />
        <Button type="button" onClick={handleAddSubmit}>
          {t("board:jobView.pipeline.addStage")}
        </Button>
      </div>

      {pendingDeleteStage && (
        <ConfirmationModal
          title={t("board:jobView.pipeline.deleteStageTitle")}
          description={t("board:jobView.pipeline.deleteStageDescription", {
            name: pendingDeleteStage.name,
          })}
          primaryButtonText={t("buttons.delete")}
          primaryButtonVariant="destructive"
          secondaryButtonText={t("buttons.cancel")}
          onConfirm={() => {
            deleteStage(pendingDeleteStage.id);
            setPendingDeleteId(null);
          }}
          onCancel={() => setPendingDeleteId(null)}
        />
      )}
    </div>
  );
}

function StageNumber({ label }: { label: string }) {
  return (
    <SectionLabel tone="muted" className="text-[10px]">
      {label}
    </SectionLabel>
  );
}

function CompletedRow({
  stage,
  numberLabel,
  editLabel,
  onDateChange,
}: {
  stage: PipelineStage;
  displayIndex: number;
  numberLabel: string;
  editLabel: string;
  onDateChange: (iso: string) => void;
}) {
  return (
    <li className="relative flex items-start gap-3 py-3 pl-8">
      <span
        aria-hidden
        className="absolute left-[5px] top-4 w-3 h-3 rounded-full ring-4 ring-surface bg-overlay flex items-center justify-center"
      >
        <Check size={10} className="text-teal" />
      </span>
      <div className="flex flex-1 flex-col gap-1 md:flex-row md:justify-between md:items-start md:gap-3">
        <div className="flex flex-col">
          <StageNumber label={numberLabel} />
          <span className="text-sm text-primary font-medium">{stage.name}</span>
        </div>
        <div className="flex flex-col items-start md:items-end">
          <span className="text-sm text-muted">
            {format(new Date(stage.completedAt!), "MMM d, yyyy")}
          </span>
          <HistoryDateEditor
            date={stage.completedAt!}
            onChange={onDateChange}
            triggerLabel={editLabel}
            disableFutureDates
          />
        </div>
      </div>
    </li>
  );
}

function CurrentRow({
  stage,
  numberLabel,
  markCompleteLabel,
  onMarkComplete,
}: {
  stage: PipelineStage;
  displayIndex: number;
  numberLabel: string;
  markCompleteLabel: string;
  onMarkComplete: () => void;
}) {
  return (
    <li className="relative flex items-start gap-3 py-3 pl-8">
      <span
        aria-hidden
        className="absolute left-[5px] top-4 w-3 h-3 rounded-full ring-4 ring-surface bg-purple animate-pulse"
      />
      <div className="flex flex-1 flex-col gap-1 md:flex-row md:justify-between md:items-center md:gap-3">
        <div className="flex flex-col">
          <StageNumber label={numberLabel} />
          <span className="text-sm text-primary font-medium">{stage.name}</span>
        </div>
        <button
          type="button"
          onClick={onMarkComplete}
          className="self-start text-xs text-purple-soft hover:text-purple-mid bg-transparent border-0 cursor-pointer transition-colors"
        >
          {markCompleteLabel}
        </button>
      </div>
    </li>
  );
}

function FutureRow({
  stage,
  numberLabel,
  reorderAria,
  deleteAria,
  renameAria,
  isRenaming,
  renameDraft,
  onRenameDraftChange,
  onStartRename,
  onCommitRename,
  onRenameKeyDown,
  onRequestDelete,
}: {
  stage: PipelineStage;
  displayIndex: number;
  numberLabel: string;
  reorderAria: string;
  deleteAria: string;
  renameAria: string;
  isRenaming: boolean;
  renameDraft: string;
  onRenameDraftChange: (value: string) => void;
  onStartRename: () => void;
  onCommitRename: () => void;
  onRenameKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
  onRequestDelete: () => void;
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

  return (
    <li
      ref={setNodeRef}
      style={style}
      className="relative flex items-start gap-3 py-3 pl-8"
    >
      <span
        aria-hidden
        className="absolute left-[5px] top-4 w-3 h-3 rounded-full ring-4 ring-surface bg-muted/40"
      />
      <div className="flex flex-1 items-center gap-2">
        <div className="flex flex-1 flex-col min-w-0">
          <StageNumber label={numberLabel} />
          {isRenaming ? (
            <Input
              autoFocus
              value={renameDraft}
              onChange={(e) => onRenameDraftChange(e.target.value)}
              onBlur={onCommitRename}
              onKeyDown={onRenameKeyDown}
              aria-label={renameAria}
              className="h-7 text-sm"
            />
          ) : (
            <button
              type="button"
              onClick={onStartRename}
              aria-label={renameAria}
              className="self-start text-sm text-primary font-medium bg-transparent border-0 p-0 cursor-text text-left hover:text-secondary transition-colors"
            >
              {stage.name}
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onRequestDelete}
          aria-label={deleteAria}
          className="text-muted hover:text-coral transition-colors bg-transparent border-0 p-1 cursor-pointer"
        >
          <X size={14} />
        </button>
        <button
          type="button"
          aria-label={reorderAria}
          className="text-muted hover:text-primary transition-colors bg-transparent border-0 p-1 cursor-grab touch-none"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={14} />
        </button>
      </div>
    </li>
  );
}
