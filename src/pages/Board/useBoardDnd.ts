import { useCallback, useState, type Dispatch, type SetStateAction } from "react";
import {
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
  type Over,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { BOARD_COLUMNS, type DragData, type Job, type JobStatus } from "@/pages/Board/types";

interface UseBoardDndArgs {
  jobs: Job[];
  setJobs: Dispatch<SetStateAction<Job[]>>;
  onDiscard: (job: Job) => void;
  onPipelineSetupNeeded?: (job: Job) => void;
}

const STATUS_VALUES = new Set<JobStatus>(BOARD_COLUMNS.map((c) => c.status));

function isJobStatus(value: unknown): value is JobStatus {
  return typeof value === "string" && STATUS_VALUES.has(value as JobStatus);
}

function resolveOverStatus(over: Over | null, jobs: Job[]): JobStatus | null {
  if (!over) return null;
  const data = over.data.current as DragData | undefined;
  if (data?.type === "column") return data.status;
  if (data?.type === "card") return data.status;
  const overId = String(over.id);
  if (isJobStatus(overId)) return overId;
  const job = jobs.find((j) => j.id === overId);
  return job ? job.status : null;
}

function moveJobAcrossColumns(
  prev: Job[],
  activeId: string,
  targetStatus: JobStatus,
  overId: string,
): Job[] {
  const fromIdx = prev.findIndex((j) => j.id === activeId);
  if (fromIdx === -1) return prev;
  const moved = { ...prev[fromIdx], status: targetStatus };
  const without = prev.filter((_, i) => i !== fromIdx);

  if (isJobStatus(overId)) {
    let lastTargetIdx = -1;
    for (let i = 0; i < without.length; i++) {
      if (without[i].status === targetStatus) lastTargetIdx = i;
    }
    const insertAt =
      lastTargetIdx >= 0 ? lastTargetIdx + 1 : without.length;
    return [...without.slice(0, insertAt), moved, ...without.slice(insertAt)];
  }

  const overIdxInWithout = without.findIndex((j) => j.id === overId);
  if (overIdxInWithout === -1) return prev;
  return [
    ...without.slice(0, overIdxInWithout),
    moved,
    ...without.slice(overIdxInWithout),
  ];
}

export function useBoardDnd({
  jobs,
  setJobs,
  onDiscard,
  onPipelineSetupNeeded,
}: UseBoardDndArgs) {
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [originalStatus, setOriginalStatus] = useState<JobStatus | null>(null);
  const [overColumnStatus, setOverColumnStatus] = useState<JobStatus | null>(
    null,
  );
  const [discardOver, setDiscardOver] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const { active } = event;
      const type = (active.data.current as DragData | undefined)?.type;
      if (type !== "card") return;
      const id = String(active.id);
      setActiveJobId(id);
      const job = jobs.find((j) => j.id === id);
      setOriginalStatus(job?.status ?? null);
    },
    [jobs],
  );

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event;
      if (!over) {
        setOverColumnStatus(null);
        setDiscardOver(false);
        return;
      }
      if (over.id === "discard") {
        setDiscardOver(true);
        setOverColumnStatus(null);
        return;
      }
      setDiscardOver(false);
      const targetStatus = resolveOverStatus(over, jobs);
      setOverColumnStatus(targetStatus);

      const activeType = (active.data.current as DragData | undefined)?.type;
      if (activeType !== "card" || !targetStatus) return;
      const activeId = String(active.id);
      const activeJob = jobs.find((j) => j.id === activeId);
      if (!activeJob || activeJob.status === targetStatus) return;

      setJobs((prev) =>
        moveJobAcrossColumns(prev, activeId, targetStatus, String(over.id)),
      );
    },
    [jobs, setJobs],
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      const activeType = (active.data.current as DragData | undefined)?.type;

      const reset = () => {
        setActiveJobId(null);
        setOriginalStatus(null);
        setOverColumnStatus(null);
        setDiscardOver(false);
      };

      const revertOptimisticMove = (id: string) => {
        if (originalStatus === null) return;
        const current = jobs.find((j) => j.id === id);
        if (!current || current.status === originalStatus) return;
        setJobs((prev) =>
          prev.map((j) =>
            j.id === id ? { ...j, status: originalStatus } : j,
          ),
        );
      };

      if (activeType !== "card") {
        reset();
        return;
      }

      const activeId = String(active.id);

      if (discardOver || over?.id === "discard") {
        revertOptimisticMove(activeId);
        const job = jobs.find((j) => j.id === activeId);
        if (job) {
          onDiscard(
            originalStatus !== null ? { ...job, status: originalStatus } : job,
          );
        }
        reset();
        return;
      }

      const targetStatus = resolveOverStatus(over, jobs);
      if (!targetStatus) {
        revertOptimisticMove(activeId);
        reset();
        return;
      }

      const activeJob = jobs.find((j) => j.id === activeId);
      if (!activeJob) {
        reset();
        return;
      }

      const sourceStatus = originalStatus ?? activeJob.status;

      if (sourceStatus === targetStatus) {
        const overId = over ? String(over.id) : null;
        if (overId && overId !== activeId && !isJobStatus(overId)) {
          setJobs((prev) => {
            const fromIndex = prev.findIndex((j) => j.id === activeId);
            const toIndex = prev.findIndex((j) => j.id === overId);
            if (fromIndex === -1 || toIndex === -1) return prev;
            return arrayMove(prev, fromIndex, toIndex);
          });
        }
        reset();
        return;
      }

      if (
        targetStatus === "interviewing" &&
        sourceStatus === "applied" &&
        activeJob.pipeline.length === 0
      ) {
        onPipelineSetupNeeded?.(activeJob);
        reset();
        return;
      }

      const newCurrentStageId =
        targetStatus === "interviewing" && activeJob.pipeline.length > 0
          ? (activeJob.pipeline.find((s) => !s.completedAt)?.id ?? null)
          : activeJob.currentStageId;

      setJobs((prev) =>
        prev.map((j) =>
          j.id === activeId
            ? {
                ...j,
                status: targetStatus,
                currentStageId: newCurrentStageId,
                updatedAt: new Date().toISOString(),
              }
            : j,
        ),
      );
      reset();
    },
    [
      jobs,
      discardOver,
      onDiscard,
      onPipelineSetupNeeded,
      setJobs,
      originalStatus,
    ],
  );

  const handleDragCancel = useCallback(() => {
    if (activeJobId !== null && originalStatus !== null) {
      const id = activeJobId;
      const status = originalStatus;
      const current = jobs.find((j) => j.id === id);
      if (current && current.status !== status) {
        setJobs((prev) =>
          prev.map((j) => (j.id === id ? { ...j, status } : j)),
        );
      }
    }
    setActiveJobId(null);
    setOriginalStatus(null);
    setOverColumnStatus(null);
    setDiscardOver(false);
  }, [activeJobId, originalStatus, jobs, setJobs]);

  const activeJob = activeJobId
    ? (jobs.find((j) => j.id === activeJobId) ?? null)
    : null;

  return {
    sensors,
    activeJobId,
    activeJob,
    overColumnStatus,
    discardOver,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleDragCancel,
  } as const;
}
