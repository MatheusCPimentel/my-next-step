import { differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/hooks";
import { LABEL_CLASS } from "../../helpers";
import type { PipelineStage } from "@/pages/Board/types";

interface ProcessInsightsProps {
  pipeline: PipelineStage[];
  currentStageId: string | null;
  jobCreatedAt: string;
}

export function ProcessInsights({
  pipeline,
  currentStageId,
  jobCreatedAt,
}: ProcessInsightsProps) {
  const { t } = useT("board");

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
