import { memo, useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { format } from "date-fns";
import { Calendar, TriangleAlert } from "lucide-react";
import type { Job, PipelineStage } from "@/pages/Board/types";
import { computeLastActivityDate } from "@/pages/Board/components/JobCard/lastActivityDate";
import { fitScoreClasses } from "@/lib/fitScore";
import { getDateLocale } from "@/lib/dateLocale";
import { useT } from "@/i18n/hooks";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const GHOSTING_THRESHOLD_DAYS = 7;

interface JobCardProps {
  job: Job;
  dragging?: boolean;
  onClick?: () => void;
}

interface PipelineProgressProps {
  pipeline: PipelineStage[];
  currentStageId: string | null;
}

function PipelineProgress({ pipeline, currentStageId }: PipelineProgressProps) {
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

function JobCardComponent({ job, dragging, onClick }: JobCardProps) {
  const { t } = useT("board");
  const [now] = useState(() => Date.now());
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: job.id,
    data: { type: "card", status: job.status },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const isCompact = job.status === "applied";

  if (isCompact) {
    return (
      <div
        ref={setNodeRef}
        onClick={onClick}
        style={style}
        {...attributes}
        {...listeners}
        className={`bg-overlay border border-border rounded-lg relative overflow-hidden p-3 flex flex-col gap-2 shrink-0 hover:border-border-hover transition-colors touch-none ${
          dragging ? "cursor-grabbing shadow-lg" : "cursor-grab"
        }`}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
        <div>
          <p className="text-sm font-medium text-primary">{job.company}</p>
          <p className="text-secondary text-xs mt-1.5">{job.title}</p>
        </div>
      </div>
    );
  }

  const latestCompletedAt = job.pipeline.reduce<string | null>((max, stage) => {
    if (!stage.completedAt) return max;
    if (!max) return stage.completedAt;
    return new Date(stage.completedAt).getTime() > new Date(max).getTime()
      ? stage.completedAt
      : max;
  }, null);
  const displayed = latestCompletedAt ?? job.updatedAt ?? job.createdAt;
  const ghostingRef = computeLastActivityDate(job);
  const fit =
    typeof job.fitScore === "number" ? fitScoreClasses(job.fitScore) : null;
  const isGhosting =
    !dragging &&
    job.status !== "offer" &&
    (now - new Date(ghostingRef).getTime()) / 86_400_000 >=
      GHOSTING_THRESHOLD_DAYS;

  return (
    <div
      ref={setNodeRef}
      onClick={onClick}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-overlay border border-border rounded-lg relative overflow-hidden p-4 flex flex-col gap-3 shrink-0 hover:border-border-hover transition-colors touch-none ${
        dragging ? "cursor-grabbing shadow-lg" : "cursor-grab"
      }`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
      <div className="absolute top-2 right-2">
        {fit ? (
          <span
            className={`inline-flex items-center gap-1 border text-[10px] font-medium px-1.5 py-0.5 rounded-full ${fit.pillTint}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full animate-pulse ${fit.dot}`}
            />
            {job.fitScore}
            {t("jobCard.fitSuffix")}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 border text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-red-500/8 border-red-500/15 text-red-400">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
            {t("jobCard.notAnalyzed")}
          </span>
        )}
      </div>
      <div>
        <p className="text-sm font-medium text-primary">{job.company}</p>
        <p className="text-secondary text-xs mt-1.5">{job.title}</p>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {job.requiredSkills.slice(0, 6).map((s, i) => (
          <span
            key={`${s.name}-${i}`}
            className="px-2 py-0.5 bg-surface rounded text-xs text-muted max-w-[120px] truncate"
          >
            {s.name}
          </span>
        ))}
        {job.requiredSkills.length > 6 && (
          <span
            key="overflow"
            className="px-2 py-0.5 bg-surface rounded text-xs text-muted"
          >
            +{job.requiredSkills.length - 6}
          </span>
        )}
        {displayed && (
          <div className="absolute bottom-2 right-3 flex items-center gap-1">
            {isGhosting ? (
              <>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span
                      tabIndex={0}
                      aria-label={t("jobCard.ghostingTooltip")}
                      className="inline-flex"
                    >
                      <TriangleAlert
                        size={12}
                        className="text-amber/60 cursor-default"
                      />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>{t("jobCard.ghostingTooltip")}</TooltipContent>
                </Tooltip>
                <time dateTime={displayed} className="text-[10px] text-muted">
                  {format(new Date(displayed), "MMM d", {
                    locale: getDateLocale(),
                  })}
                </time>
              </>
            ) : (
              <>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span
                      tabIndex={0}
                      aria-label={t("jobCard.lastActivityTooltip")}
                      className="inline-flex"
                    >
                      <Calendar size={12} className="text-muted" />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    {t("jobCard.lastActivityTooltip")}
                  </TooltipContent>
                </Tooltip>
                <time dateTime={displayed} className="text-[10px] text-muted">
                  {format(new Date(displayed), "MMM d", {
                    locale: getDateLocale(),
                  })}
                </time>
              </>
            )}
          </div>
        )}
      </div>
      <PipelineProgress
        pipeline={job.pipeline}
        currentStageId={job.currentStageId}
      />
    </div>
  );
}

export const JobCard = memo(JobCardComponent);
