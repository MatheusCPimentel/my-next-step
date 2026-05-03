import { memo, useMemo, useState, type ReactNode } from "react";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { Inbox, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { JobCard } from "@/pages/Board/components/JobCard";
import type { Job, JobStatus } from "@/pages/Board/types";
import { useT } from "@/i18n/hooks";
import type { ParseKeys } from "i18next";

interface BoardColumnProps {
  status: JobStatus;
  labelKey: string;
  jobs: Job[];
  emptyMessage: string;
  onJobClick?: (job: Job) => void;
  searchEnabled?: boolean;
  searchValue?: string;
  onSearchChange?: (next: string) => void;
  footer?: ReactNode;
}

function BoardColumnComponent({
  status,
  labelKey,
  jobs,
  emptyMessage,
  onJobClick,
  searchEnabled = false,
  searchValue,
  onSearchChange,
  footer,
}: BoardColumnProps) {
  const { t } = useT(["board", "common"]);
  const [editing, setEditing] = useState(false);

  const { setNodeRef, isOver } = useDroppable({
    id: status,
    data: { type: "column", status },
  });

  const jobIds = useMemo(() => jobs.map((j) => j.id), [jobs]);

  const showSearchInput =
    searchEnabled && (editing || (searchValue ?? "").length > 0);

  const sizingClass =
    status === "applied"
      ? "flex-1 min-w-(--board-col-width) md:basis-(--board-col-width) md:min-w-0 lg:basis-(--board-col-width-applied)"
      : "flex-1 min-w-(--board-col-width) md:basis-(--board-col-width) md:min-w-0";

  return (
    <div
      className={`relative ${sizingClass} h-full min-h-0 bg-surface rounded-xl p-3 flex flex-col gap-3`}
    >
      <div className="flex items-center gap-2 px-1 py-1">
        {searchEnabled ? (
          showSearchInput ? (
            <>
              <Input
                autoFocus
                value={searchValue ?? ""}
                placeholder={t("board:search.placeholder")}
                onChange={(e) => onSearchChange?.(e.target.value)}
                onBlur={() => {
                  if (!(searchValue ?? "").length) setEditing(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    onSearchChange?.("");
                    setEditing(false);
                    e.stopPropagation();
                  }
                }}
                className="h-7 text-xs px-2 py-0"
              />
              {(searchValue ?? "").length > 0 && (
                <button
                  type="button"
                  aria-label={t("board:search.exitAria")}
                  onClick={() => {
                    onSearchChange?.("");
                    setEditing(false);
                  }}
                  className="text-muted hover:text-primary p-0.5"
                >
                  <X size={12} />
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted select-none hover:text-primary transition-colors"
            >
              <span>{t(labelKey as ParseKeys)}</span>
              <Search size={16} className="text-muted" />
            </button>
          )
        ) : (
          <span className="text-xs font-medium uppercase tracking-wide text-muted select-none">
            {t(labelKey as ParseKeys)}
          </span>
        )}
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

      {footer && <div className="px-1 pt-1">{footer}</div>}
    </div>
  );
}

export const BoardColumn = memo(BoardColumnComponent);
