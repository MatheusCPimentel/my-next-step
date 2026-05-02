import { memo, useMemo } from "react";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { Inbox } from "lucide-react";
import { JobCard } from "@/pages/Board/components/JobCard";
import type { Job, JobStatus } from "@/pages/Board/types";
import { useT } from "@/i18n/hooks";
import type { ParseKeys } from "i18next";

interface BoardColumnProps {
  status: JobStatus;
  labelKey: string;
  jobs: Job[];
  emptyMessage: string;
  expand?: boolean;
  onJobClick?: (job: Job) => void;
}

function BoardColumnComponent({
  status,
  labelKey,
  jobs,
  emptyMessage,
  expand = false,
  onJobClick,
}: BoardColumnProps) {
  const { t } = useT(["board", "common"]);

  const { setNodeRef, isOver } = useDroppable({
    id: status,
    data: { type: "column", status },
  });

  const jobIds = useMemo(() => jobs.map((j) => j.id), [jobs]);

  const outerClass = expand
    ? "relative flex-1 h-full min-h-0 bg-surface rounded-xl p-3 flex flex-col gap-3"
    : "relative flex-1 min-w-(--board-col-width) h-full min-h-0 bg-surface rounded-xl p-3 flex flex-col gap-3";

  return (
    <div className={outerClass}>
      <div className="flex items-center gap-2 px-1 py-1">
        <span className="text-xs font-medium uppercase tracking-wide text-muted select-none">
          {t(labelKey as ParseKeys)}
        </span>
        <span className="ml-auto w-5 h-5 shrink-0 rounded-full bg-overlay flex items-center justify-center text-xs text-muted tabular-nums">
          {jobs.length}
        </span>
      </div>

      <SortableContext items={jobIds} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className={`flex-1 min-h-0 overflow-y-auto flex flex-col gap-2 rounded-lg transition-colors ${
            isOver ? "bg-overlay/40" : ""
          }`}
        >
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onClick={onJobClick ? () => onJobClick(job) : undefined}
            />
          ))}
          {jobs.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 py-8 text-center">
              <Inbox size={20} className="text-muted" />
              <span className="text-xs text-muted">{emptyMessage}</span>
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

export const BoardColumn = memo(BoardColumnComponent);
