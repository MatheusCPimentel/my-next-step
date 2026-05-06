import type { PipelineStage } from "@/pages/Board/types";
import { useT } from "@/i18n/hooks";

interface PipelineProgressProps {
  pipeline: PipelineStage[];
  currentStageId: string | null;
}

export function PipelineProgress({ pipeline, currentStageId }: PipelineProgressProps) {
  const { t } = useT("board");

  if (pipeline.length === 0) {
    return (
      <div className="border-t border-border pt-2 mt-1">
        <p className="text-xs text-muted">{t("jobCard.noPipeline")}</p>
      </div>
    );
  }

  const currentIndex = pipeline.findIndex((s) => s.id === currentStageId);
  const isComplete = currentStageId === null;
  const currentStageName =
    currentIndex >= 0 ? pipeline[currentIndex].name : null;

  return (
    <div className="border-t border-border pt-2 mt-1 flex flex-col gap-1.5">
      <p className="text-xs text-muted truncate">
        {isComplete
          ? t("jobCard.pipelineComplete")
          : `${t("jobCard.roundOfTotal", {
              n: currentIndex + 1,
              count: pipeline.length,
            })}: ${currentStageName}`}
      </p>
      <div className="flex items-center gap-1">
        {pipeline.map((stage) => {
          const completed = Boolean(stage.completedAt);
          const isCurrent = stage.id === currentStageId;
          const className = completed
            ? "w-1.5 h-1.5 rounded-full bg-purple"
            : isCurrent
              ? "w-1.5 h-1.5 rounded-full bg-purple-soft animate-pulse"
              : "w-1.5 h-1.5 rounded-full bg-transparent border border-border";
          return <span key={stage.id} aria-hidden="true" className={className} />;
        })}
      </div>
    </div>
  );
}
