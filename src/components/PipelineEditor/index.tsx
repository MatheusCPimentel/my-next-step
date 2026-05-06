import { useEffect, useState, type ReactNode } from "react";
import { Plus, Workflow } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/hooks";
import { genId } from "@/lib/utils";
import type { PipelineStage } from "@/pages/Board/types";
import { computeInitialSelection, deriveState } from "./helpers";
import { InlineAddInput, Stepper } from "./components/Stepper";
import { DetailPanel } from "./components/DetailPanel";
import { ProcessInsights } from "./components/ProcessInsights";

export { isValidStageOrder } from "./helpers";

interface PipelineEditorProps {
  pipeline: PipelineStage[];
  currentStageId: string | null;
  onChange: (next: {
    pipeline: PipelineStage[];
    currentStageId: string | null;
  }) => void;
  jobCreatedAt?: string;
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
      <Stepper
        pipeline={pipeline}
        currentStageId={currentStageId}
        selectedStageId={selectedStageId}
        isAddingInline={isAddingInline}
        onSelectStage={handleSelect}
        onReorder={(next) => onChange({ pipeline: next, currentStageId })}
        onStartAdd={() => setIsAddingInline(true)}
        onCancelAdd={() => setIsAddingInline(false)}
        onSubmitAdd={(name) => {
          addStage(name);
          setIsAddingInline(false);
        }}
      />
      {selectedStage && (
        <div className="w-full">
          <DetailPanel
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
          />
        </div>
      )}
      {jobCreatedAt && (
        <div className="w-full">
          <ProcessInsights
            pipeline={pipeline}
            currentStageId={currentStageId}
            jobCreatedAt={jobCreatedAt}
          />
        </div>
      )}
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
