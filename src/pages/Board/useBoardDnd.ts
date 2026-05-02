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

export function useBoardDnd({
  jobs,
  setJobs,
  onDiscard,
  onPipelineSetupNeeded,
}: UseBoardDndArgs) {
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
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

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const { active } = event;
    const type = (active.data.current as DragData | undefined)?.type;
    if (type === "card") {
      setActiveJobId(String(active.id));
    }
  }, []);

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { over } = event;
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
      setOverColumnStatus(resolveOverStatus(over, jobs));
    },
    [jobs],
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      const activeType = (active.data.current as DragData | undefined)?.type;

      const reset = () => {
        setActiveJobId(null);
        setOverColumnStatus(null);
        setDiscardOver(false);
      };

      if (activeType !== "card") {
        reset();
        return;
      }

      const activeId = String(active.id);

      if (discardOver || over?.id === "discard") {
        const job = jobs.find((j) => j.id === activeId);
        if (job) onDiscard(job);
        reset();
        return;
      }

      const targetStatus = resolveOverStatus(over, jobs);
      if (!targetStatus) {
        reset();
        return;
      }

      const activeJob = jobs.find((j) => j.id === activeId);
      if (!activeJob) {
        reset();
        return;
      }

      if (activeJob.status === targetStatus) {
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
        activeJob.status === "applied" &&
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
    [jobs, discardOver, onDiscard, onPipelineSetupNeeded, setJobs],
  );

  const handleDragCancel = useCallback(() => {
    setActiveJobId(null);
    setOverColumnStatus(null);
    setDiscardOver(false);
  }, []);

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
