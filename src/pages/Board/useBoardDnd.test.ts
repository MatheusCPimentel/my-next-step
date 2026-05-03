import { describe, expect, it, vi, type Mock } from "vitest";
import { useState, type SetStateAction } from "react";
import { act, renderHook } from "@testing-library/react";
import type {
  DragStartEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import { useBoardDnd } from "@/pages/Board/useBoardDnd";
import type { Job, JobStatus } from "@/pages/Board/types";

const makeJob = (overrides: Partial<Job> = {}): Job => ({
  id: "j1",
  company: "Acme",
  title: "Engineer",
  description: "...",
  requiredSkills: [],
  niceToHaveSkills: [],
  status: "applied",
  pipeline: [],
  currentStageId: null,
  createdAt: "2026-04-01T00:00:00.000Z",
  updatedAt: "2026-04-01T00:00:00.000Z",
  ...overrides,
});

function dragStartEvent(id: string, status: JobStatus): DragStartEvent {
  return {
    active: {
      id,
      data: { current: { type: "card", status } },
    },
  } as unknown as DragStartEvent;
}

type OverData =
  | { type: "card"; status: JobStatus }
  | { type: "column"; status: JobStatus }
  | undefined;

function dragEndEvent(
  activeId: string,
  activeStatus: JobStatus,
  overId: string | null,
  overData?: OverData,
): DragEndEvent {
  return {
    active: {
      id: activeId,
      data: { current: { type: "card", status: activeStatus } },
    },
    over:
      overId === null
        ? null
        : { id: overId, data: { current: overData } },
  } as unknown as DragEndEvent;
}

interface UseHarnessArgs {
  initialJobs: Job[];
  onDiscard?: (job: Job) => void;
  onAppliedToInterviewingMove?: (job: Job) => void;
  setJobsSpy?: Mock<(updater: SetStateAction<Job[]>) => void>;
}

function useHarness({
  initialJobs,
  onDiscard = vi.fn(),
  onAppliedToInterviewingMove,
  setJobsSpy,
}: UseHarnessArgs) {
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const wrappedSetJobs: typeof setJobs = (updater) => {
    setJobsSpy?.(updater);
    setJobs(updater);
  };
  const dnd = useBoardDnd({
    jobs,
    setJobs: wrappedSetJobs,
    onDiscard,
    onAppliedToInterviewingMove,
  });
  return { jobs, ...dnd };
}

describe("useBoardDnd", () => {
  describe("handleDragEnd — discard", () => {
    it("calls onDiscard with the dragged job when dropped on the discard zone", () => {
      const onDiscard = vi.fn();
      const initialJobs = [makeJob({ id: "j1", status: "applied" })];
      const { result } = renderHook(() =>
        useHarness({ initialJobs, onDiscard }),
      );

      act(() => {
        result.current.handleDragStart(dragStartEvent("j1", "applied"));
      });
      act(() => {
        result.current.handleDragEnd(
          dragEndEvent("j1", "applied", "discard"),
        );
      });

      expect(onDiscard).toHaveBeenCalledTimes(1);
      expect((onDiscard.mock.calls[0][0] as Job).id).toBe("j1");
    });
  });

  describe("handleDragEnd — cross-column move", () => {
    it("updates job.status and updatedAt when dropped on a different status column", () => {
      const initialJobs = [
        makeJob({
          id: "j1",
          status: "applied",
          pipeline: [{ id: "s1", name: "Recruiter call" }],
          currentStageId: "s1",
        }),
        makeJob({ id: "j2", status: "interviewing" }),
      ];
      const { result } = renderHook(() => useHarness({ initialJobs }));

      act(() => {
        result.current.handleDragStart(dragStartEvent("j1", "applied"));
      });
      act(() => {
        result.current.handleDragEnd(
          dragEndEvent("j1", "applied", "interviewing", {
            type: "column",
            status: "interviewing",
          }),
        );
      });

      const moved = result.current.jobs.find((j) => j.id === "j1")!;
      expect(moved.status).toBe("interviewing");
    });

    it("updates updatedAt to a newer ISO timestamp on cross-column move", () => {
      const oldStamp = "2026-04-01T00:00:00.000Z";
      const initialJobs = [
        makeJob({
          id: "j1",
          status: "applied",
          pipeline: [{ id: "s1", name: "Recruiter call" }],
          currentStageId: "s1",
          updatedAt: oldStamp,
        }),
      ];
      const { result } = renderHook(() => useHarness({ initialJobs }));

      act(() => {
        result.current.handleDragStart(dragStartEvent("j1", "applied"));
      });
      act(() => {
        result.current.handleDragEnd(
          dragEndEvent("j1", "applied", "interviewing", {
            type: "column",
            status: "interviewing",
          }),
        );
      });

      const moved = result.current.jobs.find((j) => j.id === "j1")!;
      expect(new Date(moved.updatedAt).getTime()).toBeGreaterThan(
        new Date(oldStamp).getTime(),
      );
    });

    it("resolves over status from over.id when over.data.current is missing (empty column drop)", () => {
      const initialJobs = [
        makeJob({
          id: "j1",
          status: "applied",
          pipeline: [{ id: "s1", name: "Recruiter call" }],
          currentStageId: "s1",
        }),
      ];
      const { result } = renderHook(() => useHarness({ initialJobs }));

      act(() => {
        result.current.handleDragStart(dragStartEvent("j1", "applied"));
      });
      act(() => {
        result.current.handleDragEnd(
          dragEndEvent("j1", "applied", "interviewing", undefined),
        );
      });

      expect(result.current.jobs.find((j) => j.id === "j1")!.status).toBe(
        "interviewing",
      );
    });
  });

  describe("handleDragEnd — applied to interviewing pipeline routing", () => {
    it("updates status and fires onAppliedToInterviewingMove with the moved job when pipeline is empty", () => {
      const onAppliedToInterviewingMove = vi.fn();
      const initialJobs = [
        makeJob({ id: "j1", status: "applied", pipeline: [] }),
      ];
      const { result } = renderHook(() =>
        useHarness({ initialJobs, onAppliedToInterviewingMove }),
      );

      act(() => {
        result.current.handleDragStart(dragStartEvent("j1", "applied"));
      });
      act(() => {
        result.current.handleDragEnd(
          dragEndEvent("j1", "applied", "interviewing", {
            type: "column",
            status: "interviewing",
          }),
        );
      });

      const moved = result.current.jobs.find((j) => j.id === "j1")!;
      expect(moved.status).toBe("interviewing");
      expect(onAppliedToInterviewingMove).toHaveBeenCalledTimes(1);
      const arg = onAppliedToInterviewingMove.mock.calls[0][0] as Job;
      expect(arg.id).toBe("j1");
      expect(arg.status).toBe("interviewing");
    });

    it("fires onAppliedToInterviewingMove even when pipeline is non-empty", () => {
      const onAppliedToInterviewingMove = vi.fn();
      const initialJobs = [
        makeJob({
          id: "j1",
          status: "applied",
          pipeline: [{ id: "s1", name: "Recruiter call" }],
          currentStageId: "s1",
        }),
      ];
      const { result } = renderHook(() =>
        useHarness({ initialJobs, onAppliedToInterviewingMove }),
      );

      act(() => {
        result.current.handleDragStart(dragStartEvent("j1", "applied"));
      });
      act(() => {
        result.current.handleDragEnd(
          dragEndEvent("j1", "applied", "interviewing", {
            type: "column",
            status: "interviewing",
          }),
        );
      });

      expect(onAppliedToInterviewingMove).toHaveBeenCalledTimes(1);
    });

    it("does not fire onAppliedToInterviewingMove for non applied→interviewing moves", () => {
      const onAppliedToInterviewingMove = vi.fn();
      const initialJobs = [
        makeJob({
          id: "j1",
          status: "interviewing",
          pipeline: [{ id: "s1", name: "Recruiter call" }],
          currentStageId: "s1",
        }),
      ];
      const { result } = renderHook(() =>
        useHarness({ initialJobs, onAppliedToInterviewingMove }),
      );

      act(() => {
        result.current.handleDragStart(dragStartEvent("j1", "interviewing"));
      });
      act(() => {
        result.current.handleDragEnd(
          dragEndEvent("j1", "interviewing", "offer", {
            type: "column",
            status: "offer",
          }),
        );
      });

      expect(onAppliedToInterviewingMove).not.toHaveBeenCalled();
    });

    it("sets currentStageId to the first incomplete stage when pipeline is non-empty", () => {
      const initialJobs = [
        makeJob({
          id: "j1",
          status: "applied",
          pipeline: [
            {
              id: "s1",
              name: "Recruiter call",
              completedAt: "2026-04-15T12:00:00.000Z",
            },
            { id: "s2", name: "Technical" },
            { id: "s3", name: "Behavioral" },
          ],
          currentStageId: null,
        }),
      ];
      const { result } = renderHook(() => useHarness({ initialJobs }));

      act(() => {
        result.current.handleDragStart(dragStartEvent("j1", "applied"));
      });
      act(() => {
        result.current.handleDragEnd(
          dragEndEvent("j1", "applied", "interviewing", {
            type: "column",
            status: "interviewing",
          }),
        );
      });

      const moved = result.current.jobs.find((j) => j.id === "j1")!;
      expect(moved.status).toBe("interviewing");
      expect(moved.currentStageId).toBe("s2");
    });
  });

  describe("handleDragEnd — currentStageId preservation", () => {
    it("preserves currentStageId when moving from interviewing to applied", () => {
      const initialJobs = [
        makeJob({
          id: "j1",
          status: "interviewing",
          pipeline: [
            { id: "s1", name: "Recruiter call" },
            { id: "s2", name: "Technical" },
          ],
          currentStageId: "s2",
        }),
      ];
      const { result } = renderHook(() => useHarness({ initialJobs }));

      act(() => {
        result.current.handleDragStart(dragStartEvent("j1", "interviewing"));
      });
      act(() => {
        result.current.handleDragEnd(
          dragEndEvent("j1", "interviewing", "applied", {
            type: "column",
            status: "applied",
          }),
        );
      });

      const moved = result.current.jobs.find((j) => j.id === "j1")!;
      expect(moved.status).toBe("applied");
      expect(moved.currentStageId).toBe("s2");
    });

    it("preserves currentStageId when moving from interviewing to offer", () => {
      const initialJobs = [
        makeJob({
          id: "j1",
          status: "interviewing",
          pipeline: [
            { id: "s1", name: "Recruiter call" },
            { id: "s2", name: "Technical" },
          ],
          currentStageId: "s2",
        }),
      ];
      const { result } = renderHook(() => useHarness({ initialJobs }));

      act(() => {
        result.current.handleDragStart(dragStartEvent("j1", "interviewing"));
      });
      act(() => {
        result.current.handleDragEnd(
          dragEndEvent("j1", "interviewing", "offer", {
            type: "column",
            status: "offer",
          }),
        );
      });

      const moved = result.current.jobs.find((j) => j.id === "j1")!;
      expect(moved.status).toBe("offer");
      expect(moved.currentStageId).toBe("s2");
    });
  });

  describe("handleDragEnd — same column", () => {
    it("does not change job contents when dropped on the same status column it came from", () => {
      const initialJobs = [
        makeJob({ id: "j1", status: "applied" }),
        makeJob({ id: "j2", status: "applied" }),
      ];
      const before = JSON.stringify(initialJobs);
      const { result } = renderHook(() => useHarness({ initialJobs }));

      act(() => {
        result.current.handleDragStart(dragStartEvent("j1", "applied"));
      });
      act(() => {
        result.current.handleDragEnd(
          dragEndEvent("j1", "applied", "applied", {
            type: "column",
            status: "applied",
          }),
        );
      });

      expect(JSON.stringify(result.current.jobs)).toBe(before);
    });

    it("reorders jobs within the same status via arrayMove when dropped on a sibling card", () => {
      const initialJobs = [
        makeJob({ id: "a", status: "applied" }),
        makeJob({ id: "b", status: "applied" }),
      ];
      const { result } = renderHook(() => useHarness({ initialJobs }));

      act(() => {
        result.current.handleDragStart(dragStartEvent("a", "applied"));
      });
      act(() => {
        result.current.handleDragEnd(
          dragEndEvent("a", "applied", "b", {
            type: "card",
            status: "applied",
          }),
        );
      });

      expect(result.current.jobs.map((j) => j.id)).toEqual(["b", "a"]);
    });
  });

  describe("handleDragEnd — null over", () => {
    it("does not call setJobs or onDiscard when over is null", () => {
      const onDiscard = vi.fn();
      const setJobsSpy = vi.fn();
      const initialJobs = [makeJob({ id: "j1", status: "applied" })];
      const { result } = renderHook(() =>
        useHarness({ initialJobs, onDiscard, setJobsSpy }),
      );

      act(() => {
        result.current.handleDragStart(dragStartEvent("j1", "applied"));
      });
      act(() => {
        result.current.handleDragEnd(
          dragEndEvent("j1", "applied", null),
        );
      });

      expect(setJobsSpy).not.toHaveBeenCalled();
      expect(onDiscard).not.toHaveBeenCalled();
    });

    it("resets per-drag state when over is null", () => {
      const initialJobs = [makeJob({ id: "j1", status: "applied" })];
      const { result } = renderHook(() => useHarness({ initialJobs }));

      act(() => {
        result.current.handleDragStart(dragStartEvent("j1", "applied"));
      });
      act(() => {
        result.current.handleDragEnd(
          dragEndEvent("j1", "applied", null),
        );
      });

      expect(result.current.activeJobId).toBeNull();
      expect(result.current.overColumnStatus).toBeNull();
      expect(result.current.discardOver).toBe(false);
    });
  });

  describe("handleDragCancel", () => {
    it("clears active drag state without mutating jobs", () => {
      const setJobsSpy = vi.fn();
      const initialJobs = [makeJob({ id: "j1", status: "applied" })];
      const { result } = renderHook(() =>
        useHarness({ initialJobs, setJobsSpy }),
      );

      act(() => {
        result.current.handleDragStart(dragStartEvent("j1", "applied"));
      });

      expect(result.current.activeJobId).toBe("j1");

      act(() => {
        result.current.handleDragCancel();
      });

      expect(result.current.activeJobId).toBeNull();
      expect(result.current.overColumnStatus).toBeNull();
      expect(result.current.discardOver).toBe(false);
      expect(setJobsSpy).not.toHaveBeenCalled();
    });
  });
});
