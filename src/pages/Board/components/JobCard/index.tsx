import { memo, useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { format } from "date-fns";
import { TriangleAlert } from "lucide-react";
import type { Job } from "@/pages/Board/types";
import { fitScoreClasses } from "@/lib/fitScore";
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
    data: { type: "card", columnId: job.columnId },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const latestStageDate =
    job.stageHistory && job.stageHistory.length > 0
      ? job.stageHistory.reduce(
          (max, entry) =>
            new Date(entry.date).getTime() > new Date(max).getTime()
              ? entry.date
              : max,
          job.stageHistory[0].date,
        )
      : null;
  const displayed = latestStageDate ?? job.updatedAt ?? job.createdAt;
  const fit =
    typeof job.fitScore === "number" ? fitScoreClasses(job.fitScore) : null;
  const isGhosting =
    !dragging &&
    job.columnId !== "offer" &&
    displayed != null &&
    (now - new Date(displayed).getTime()) / 86_400_000 >=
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
        {job.requiredSkills.slice(0, 4).map((s, i) => (
          <span
            key={`${s.name}-${i}`}
            className="px-2 py-0.5 bg-surface rounded text-xs text-muted max-w-[120px] truncate"
          >
            {s.name}
          </span>
        ))}
        {job.requiredSkills.length > 4 && (
          <span
            key="overflow"
            className="px-2 py-0.5 bg-surface rounded text-xs text-muted"
          >
            +{job.requiredSkills.length - 4}
          </span>
        )}
        {displayed && (
          <div className="absolute bottom-2 right-3 flex items-center gap-1">
            {isGhosting && (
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
            )}
            <time dateTime={displayed} className="text-[10px] text-muted">
              {format(new Date(displayed), "MMM d")}
            </time>
          </div>
        )}
      </div>
    </div>
  );
}

export const JobCard = memo(JobCardComponent);
