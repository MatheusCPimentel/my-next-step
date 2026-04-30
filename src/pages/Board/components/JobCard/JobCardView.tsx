import { forwardRef, memo, type HTMLAttributes } from "react";
import { format } from "date-fns";
import type { Job } from "@/pages/Board/types";
import { fitScoreClasses } from "@/lib/fitScore";
import { useT } from "@/i18n/hooks";

interface JobCardViewProps extends HTMLAttributes<HTMLDivElement> {
  job: Job;
  dragging?: boolean;
  onClick?: () => void;
}

const JobCardViewComponent = forwardRef<HTMLDivElement, JobCardViewProps>(
  ({ job, dragging, onClick, className, ...rest }, ref) => {
    const { t } = useT("board");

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

    return (
      <div
        ref={ref}
        onClick={onClick}
        {...rest}
        className={`bg-overlay border border-border rounded-lg relative overflow-hidden p-4 flex flex-col gap-3 shrink-0 hover:border-border-hover transition-colors touch-none ${
          dragging ? "cursor-grabbing shadow-lg" : "cursor-grab"
        } ${className ?? ""}`}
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
          <p className="text-secondary text-xs mt-0.5">{job.title}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {job.requiredSkills.map((s, i) => (
            <span
              key={`${s.name}-${i}`}
              className="px-2 py-0.5 bg-surface rounded text-xs text-muted"
            >
              {s.name}
            </span>
          ))}
          {displayed && (
            <time
              dateTime={displayed}
              className="text-[10px] text-muted ml-auto flex-shrink-0"
            >
              {format(new Date(displayed), "MMM d")}
            </time>
          )}
        </div>
      </div>
    );
  },
);

JobCardViewComponent.displayName = "JobCardView";

export const JobCardView = memo(JobCardViewComponent);
