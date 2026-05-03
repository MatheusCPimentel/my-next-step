import { useCallback, useMemo, useState } from "react";
import { Info, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DndContext, DragOverlay } from "@dnd-kit/core";
import { BoardColumn } from "@/pages/Board/components/BoardColumn";
import { JobCard } from "@/pages/Board/components/JobCard";
import { DiscardZone } from "@/pages/Board/components/DiscardZone";
import {
  DiscardDialog,
  type DiscardOutcome,
} from "@/pages/Board/components/DiscardDialog";
import { PipelineSetupModal } from "@/pages/Board/components/PipelineSetupModal";
import { JobDialog } from "@/components/JobDialog";
import { ConfirmationModal } from "@/components/ConfirmationModal";
import { INITIAL_JOBS } from "@/pages/Board/mockData";
import {
  BOARD_COLUMNS,
  type Job,
  type JobStatus,
  type PipelineStage,
} from "@/pages/Board/types";
import { useBoardDnd } from "@/pages/Board/useBoardDnd";
import { useT } from "@/i18n/hooks";
import type { ParseKeys } from "i18next";

type DialogState =
  | { kind: "closed" }
  | { kind: "create" }
  | { kind: "view-or-edit"; jobId: string };

const EMPTY_MESSAGE_KEY: Record<JobStatus, string> = {
  applied: "board:empty.applied",
  interviewing: "board:empty.interviewing",
  offer: "board:empty.offer",
};

const APPLIED_RECENT_WINDOW_DAYS = 14;
const APPLIED_RECENT_WINDOW_MS = APPLIED_RECENT_WINDOW_DAYS * 86_400_000;

function isOlderHiddenApplied(job: Job): boolean {
  if (job.pipeline.length > 0) return false;
  return Date.now() - new Date(job.createdAt).getTime() > APPLIED_RECENT_WINDOW_MS;
}

export function Board() {
  const { t } = useT(["board", "common"]);
  const [jobs, setJobs] = useState<Job[]>(INITIAL_JOBS);
  const [pendingDiscardJob, setPendingDiscardJob] = useState<Job | null>(null);
  const [pipelineSetupJob, setPipelineSetupJob] = useState<Job | null>(null);
  const [dialog, setDialog] = useState<DialogState>({ kind: "closed" });
  const [appliedSearch, setAppliedSearch] = useState("");

  const matchesAppliedSearch = useCallback(
    (job: Job): boolean => {
      const q = appliedSearch.trim().toLowerCase();
      if (!q) return true;
      return job.company.toLowerCase().includes(q);
    },
    [appliedSearch],
  );

  const {
    sensors,
    activeJob,
    activeJobId,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleDragCancel,
  } = useBoardDnd({
    jobs,
    setJobs,
    onDiscard: (job) => setPendingDiscardJob(job),
    onPipelineSetupNeeded: (job) => setPipelineSetupJob(job),
  });

  const handlePipelineSetupConfirm = useCallback(
    (pipeline: PipelineStage[], currentStageId: string | null) => {
      const target = pipelineSetupJob;
      if (!target) return;
      setJobs((prev) =>
        prev.map((j) =>
          j.id === target.id
            ? {
                ...j,
                status: "interviewing",
                pipeline,
                currentStageId,
                updatedAt: new Date().toISOString(),
              }
            : j,
        ),
      );
      setPipelineSetupJob(null);
    },
    [pipelineSetupJob],
  );

  const handlePipelineSetupCancel = useCallback(() => {
    const target = pipelineSetupJob;
    if (target) {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === target.id ? { ...j, status: "applied" } : j,
        ),
      );
    }
    setPipelineSetupJob(null);
  }, [pipelineSetupJob]);

  const handleConfirmDiscard = useCallback(
    (outcome: DiscardOutcome) => {
      if (!pendingDiscardJob) return;
      if (outcome.kind === "removed") {
        setJobs((prev) => prev.filter((j) => j.id !== pendingDiscardJob.id));
      } else {
        const now = new Date().toISOString();
        setJobs((prev) =>
          prev.map((j) =>
            j.id === pendingDiscardJob.id
              ? {
                  ...j,
                  rejection: {
                    stageId: outcome.stageId,
                    rejectedAt: now,
                    sentToLevelUp: outcome.sentToLevelUp,
                  },
                  updatedAt: now,
                }
              : j,
          ),
        );
        if (outcome.sentToLevelUp && outcome.questions.length > 0) {
          // Real cross-page persistence requires backend / shared store. For V1 (mocked),
          // log the intended LevelUp entries so the wiring is visible in dev tools.
          console.info(
            "[LevelUp] would create entries from rejection:",
            outcome.questions,
          );
        }
      }
      setPendingDiscardJob(null);
    },
    [pendingDiscardJob],
  );

  const handleJobClick = useCallback((job: Job) => {
    setDialog({ kind: "view-or-edit", jobId: job.id });
  }, []);

  const dialogJob = useMemo(
    () =>
      dialog.kind === "view-or-edit"
        ? jobs.find((j) => j.id === dialog.jobId)
        : undefined,
    [dialog, jobs],
  );

  const handleJobSubmit = useCallback((submitted: Job) => {
    setJobs((prev) => {
      const i = prev.findIndex((j) => j.id === submitted.id);
      const now = new Date().toISOString();
      if (i === -1) {
        return [
          ...prev,
          {
            ...submitted,
            createdAt: now,
            updatedAt: now,
          },
        ];
      }
      const copy = prev.slice();
      copy[i] = { ...submitted, updatedAt: now };
      return copy;
    });
  }, []);

  const isCardDragging = activeJobId !== null;

  return (
    <div className="flex flex-col gap-4 -mx-6 h-full min-h-0">
      <div className="flex items-center justify-between px-6">
        <h1 className="text-primary">{t("page.title")}</h1>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setDialog({ kind: "create" })}
            className="h-9 px-3 gap-2"
          >
            <Plus size={16} />
            <span>{t("page.addJob")}</span>
          </Button>
        </div>
      </div>
      <DndContext
        sensors={sensors}
        accessibility={{ restoreFocus: false }}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="board-scroll flex-1 min-h-0 overflow-x-auto overflow-y-hidden px-6 pb-2">
          <div className="flex items-stretch gap-3 h-full">
            {BOARD_COLUMNS.map(({ status, labelKey }) => {
              const baseJobs = jobs.filter(
                (j) => j.status === status && !j.rejection,
              );
              const columnJobs =
                status === "applied"
                  ? baseJobs.filter(
                      (j) =>
                        !isOlderHiddenApplied(j) && matchesAppliedSearch(j),
                    )
                  : baseJobs;
              const olderHidden =
                status === "applied"
                  ? baseJobs.filter(isOlderHiddenApplied).length
                  : 0;
              return (
                <BoardColumn
                  key={status}
                  status={status}
                  labelKey={labelKey}
                  jobs={columnJobs}
                  emptyMessage={t(EMPTY_MESSAGE_KEY[status] as ParseKeys)}
                  onJobClick={handleJobClick}
                  searchEnabled={status === "applied"}
                  searchValue={
                    status === "applied" ? appliedSearch : undefined
                  }
                  onSearchChange={
                    status === "applied" ? setAppliedSearch : undefined
                  }
                  footer={
                    status === "applied" && olderHidden > 0 ? (
                      <span className="flex items-center gap-1.5 text-xs text-muted">
                        <span>
                          {t("applied.olderHidden", { count: olderHidden })}
                        </span>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              type="button"
                              aria-label={t("applied.olderHiddenTooltipAria")}
                              className="inline-flex text-muted hover:text-secondary transition-colors"
                            >
                              <Info size={14} />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent className="max-w-xs">
                            {t("applied.olderHiddenTooltip")}
                          </TooltipContent>
                        </Tooltip>
                      </span>
                    ) : undefined
                  }
                />
              );
            })}
          </div>
        </div>
        <div
          className={`px-6 transition-opacity ${
            isCardDragging ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <DiscardZone />
        </div>
        <DragOverlay style={{ zIndex: 40 }}>
          {activeJob ? <JobCard job={activeJob} dragging /> : null}
        </DragOverlay>
      </DndContext>
      <DiscardDialog
        open={
          pendingDiscardJob !== null && pendingDiscardJob.status !== "applied"
        }
        onOpenChange={(open) => {
          if (!open) setPendingDiscardJob(null);
        }}
        job={
          pendingDiscardJob && pendingDiscardJob.status !== "applied"
            ? pendingDiscardJob
            : null
        }
        onConfirm={handleConfirmDiscard}
      />
      {pendingDiscardJob?.status === "applied" && (
        <ConfirmationModal
          title={t("board:discardApplied.title", {
            company: pendingDiscardJob.company,
          })}
          description={t("board:discardApplied.body")}
          primaryButtonText={t("common:buttons.discard")}
          primaryButtonVariant="destructive"
          secondaryButtonText={t("common:buttons.cancel")}
          onConfirm={() => handleConfirmDiscard({ kind: "removed" })}
          onCancel={() => setPendingDiscardJob(null)}
        />
      )}
      <PipelineSetupModal
        job={pipelineSetupJob}
        onConfirm={handlePipelineSetupConfirm}
        onCancel={handlePipelineSetupCancel}
      />
      <JobDialog
        mode={dialog.kind === "create" ? "create" : "view"}
        job={dialogJob}
        jobMatch={dialogJob?.jobMatch}
        open={dialog.kind !== "closed"}
        onOpenChange={(open) => {
          if (!open) setDialog({ kind: "closed" });
        }}
        onSubmit={handleJobSubmit}
        onJobUpdate={handleJobSubmit}
      />
    </div>
  );
}
