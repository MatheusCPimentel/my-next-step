import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { useEffect, useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "@/i18n";
import { DiscardDialog } from "@/pages/Board/components/DiscardDialog";
import type { DiscardPayload } from "@/pages/Board/components/DiscardDialog";
import type { Job, JobStatus, PipelineStage } from "@/pages/Board/types";

beforeAll(async () => {
  if (!i18n.isInitialized) {
    await new Promise<void>((resolve) => {
      i18n.on("initialized", () => resolve());
    });
  }
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = vi.fn();
  }
  if (!Element.prototype.hasPointerCapture) {
    Element.prototype.hasPointerCapture = vi.fn(() => false);
  }
  if (!Element.prototype.releasePointerCapture) {
    Element.prototype.releasePointerCapture = vi.fn();
  }
});

beforeEach(async () => {
  await i18n.changeLanguage("en");
});

afterEach(async () => {
  await i18n.changeLanguage("en");
});

const makePipeline = (): PipelineStage[] => [
  { id: "stg-phone", name: "Phone Screen" },
  { id: "stg-tech", name: "Tech Interview" },
];

interface MakeJobOpts {
  id?: string;
  company?: string;
  status?: JobStatus;
  pipeline?: PipelineStage[];
  currentStageId?: string | null;
}

const makeJob = (opts: MakeJobOpts = {}): Job => ({
  id: opts.id ?? "job-1",
  company: opts.company ?? "Acme",
  title: "Engineer",
  description: "",
  requiredSkills: [],
  niceToHaveSkills: [],
  status: opts.status ?? "applied",
  pipeline: opts.pipeline ?? [],
  currentStageId: opts.currentStageId ?? null,
  createdAt: "2026-04-01T00:00:00.000Z",
  updatedAt: "2026-04-01T00:00:00.000Z",
});

interface HarnessProps {
  initialOpen?: boolean;
  onConfirm?: (payload: DiscardPayload) => void;
  job?: Job | null;
}

function Harness({
  initialOpen = true,
  onConfirm = vi.fn() as (payload: DiscardPayload) => void,
  job = makeJob(),
}: HarnessProps) {
  const [open, setOpen] = useState(initialOpen);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        external-open
      </button>
      <button type="button" onClick={() => setOpen(false)}>
        external-close
      </button>
      <DiscardDialog
        open={open}
        onOpenChange={setOpen}
        job={job}
        onConfirm={onConfirm}
      />
    </>
  );
}

describe("DiscardDialog", () => {
  describe("Applied job - skip stage step", () => {
    it("opens directly to the choose step (no stage step)", () => {
      render(<Harness job={makeJob({ status: "applied" })} />);

      expect(screen.getByText(/remove acme\?/i)).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /^discard/i }),
      ).toBeInTheDocument();
      expect(
        screen.queryByText(/which stage were you rejected at/i),
      ).not.toBeInTheDocument();
    });

    it("clicking Discard calls onConfirm with stageId null and sentToLevelUp false", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(
        <Harness job={makeJob({ status: "applied" })} onConfirm={onConfirm} />,
      );

      await user.click(screen.getByRole("button", { name: /^discard/i }));

      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onConfirm).toHaveBeenCalledWith({
        stageId: null,
        sentToLevelUp: false,
        questions: [],
      });
    });

    it("Rejected path with one Q&A confirms with sentToLevelUp true and null stage refs", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(
        <Harness job={makeJob({ status: "applied" })} onConfirm={onConfirm} />,
      );

      await user.click(screen.getByRole("button", { name: /^rejected/i }));
      await user.click(screen.getByRole("button", { name: /add question/i }));

      await user.type(
        screen.getByPlaceholderText("Question they asked"),
        "Why us?",
      );
      await user.type(
        screen.getByPlaceholderText(/what should the answer have been/i),
        "Mission alignment.",
      );

      await user.click(screen.getByRole("button", { name: /^confirm$/i }));

      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onConfirm).toHaveBeenCalledWith({
        stageId: null,
        sentToLevelUp: true,
        questions: [
          {
            categoryId: null,
            stageId: null,
            stageName: null,
            question: "Why us?",
            answer: "Mission alignment.",
          },
        ],
      });
    });
  });

  describe("Interviewing job - stage step first", () => {
    it("renders the stage step first with the current stage pre-selected", () => {
      const pipeline = makePipeline();
      render(
        <Harness
          job={makeJob({
            status: "interviewing",
            pipeline,
            currentStageId: "stg-tech",
          })}
        />,
      );

      expect(
        screen.getByText(/which stage were you rejected at/i),
      ).toBeInTheDocument();

      const continueButton = screen.getByRole("button", { name: /^continue$/i });
      expect(continueButton).not.toBeDisabled();
    });

    it("Discard path with selected stage emits payload with stageId set and sentToLevelUp false", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      const pipeline = makePipeline();
      render(
        <Harness
          job={makeJob({
            status: "interviewing",
            pipeline,
            currentStageId: "stg-phone",
          })}
          onConfirm={onConfirm}
        />,
      );

      await user.click(screen.getByRole("button", { name: /tech interview/i }));
      await user.click(screen.getByRole("button", { name: /^continue$/i }));
      await user.click(screen.getByRole("button", { name: /^discard/i }));

      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onConfirm).toHaveBeenCalledWith({
        stageId: "stg-tech",
        sentToLevelUp: false,
        questions: [],
      });
    });

    it("Rejected path with one Q&A carries stageId and stageName on each question", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      const pipeline = makePipeline();
      render(
        <Harness
          job={makeJob({
            status: "interviewing",
            pipeline,
            currentStageId: "stg-phone",
          })}
          onConfirm={onConfirm}
        />,
      );

      await user.click(screen.getByRole("button", { name: /tech interview/i }));
      await user.click(screen.getByRole("button", { name: /^continue$/i }));
      await user.click(screen.getByRole("button", { name: /^rejected/i }));
      await user.click(screen.getByRole("button", { name: /add question/i }));

      await user.type(
        screen.getByPlaceholderText("Question they asked"),
        "Reverse a tree?",
      );
      await user.type(
        screen.getByPlaceholderText(/what should the answer have been/i),
        "Recursion swap children.",
      );

      await user.click(screen.getByRole("button", { name: /^confirm$/i }));

      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onConfirm).toHaveBeenCalledWith({
        stageId: "stg-tech",
        sentToLevelUp: true,
        questions: [
          {
            categoryId: null,
            stageId: "stg-tech",
            stageName: "Tech Interview",
            question: "Reverse a tree?",
            answer: "Recursion swap children.",
          },
        ],
      });
    });
  });

  describe("Interviewing job with empty pipeline", () => {
    it("renders an empty-state hint and a Continue without stage button", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(
        <Harness
          job={makeJob({
            status: "interviewing",
            pipeline: [],
            currentStageId: null,
          })}
          onConfirm={onConfirm}
        />,
      );

      expect(
        screen.getByText(/no pipeline stages defined/i),
      ).toBeInTheDocument();

      await user.click(
        screen.getByRole("button", { name: /continue without stage/i }),
      );

      expect(
        screen.getByRole("button", { name: /^discard/i }),
      ).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: /^discard/i }));

      expect(onConfirm).toHaveBeenCalledWith({
        stageId: null,
        sentToLevelUp: false,
        questions: [],
      });
    });
  });

  describe("debrief validation", () => {
    it("blocks Confirm and marks empty question as aria-invalid when answer has text", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(<Harness onConfirm={onConfirm} />);

      await user.click(screen.getByRole("button", { name: /^rejected/i }));
      await user.click(screen.getByRole("button", { name: /add question/i }));

      const answer = screen.getByPlaceholderText(
        /what should the answer have been/i,
      );
      await user.type(answer, "Some answer text.");

      await user.click(screen.getByRole("button", { name: /^confirm$/i }));

      expect(onConfirm).not.toHaveBeenCalled();
      const question = screen.getByPlaceholderText("Question they asked");
      expect(question).toHaveAttribute("aria-invalid", "true");
    });

    it("treats whitespace-only fields as invalid", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(<Harness onConfirm={onConfirm} />);

      await user.click(screen.getByRole("button", { name: /^rejected/i }));
      await user.click(screen.getByRole("button", { name: /add question/i }));

      const question = screen.getByPlaceholderText("Question they asked");
      const answer = screen.getByPlaceholderText(
        /what should the answer have been/i,
      );
      await user.type(question, "   ");
      await user.type(answer, "   ");

      await user.click(screen.getByRole("button", { name: /^confirm$/i }));

      expect(onConfirm).not.toHaveBeenCalled();
      expect(question).toHaveAttribute("aria-invalid", "true");
      expect(answer).toHaveAttribute("aria-invalid", "true");
    });
  });

  describe("8-question limit", () => {
    it("hides the Add question button at 8 pairs and restores it after removing one", async () => {
      const user = userEvent.setup();
      render(<Harness />);

      await user.click(screen.getByRole("button", { name: /^rejected/i }));

      for (let i = 0; i < 8; i++) {
        await user.click(screen.getByRole("button", { name: /add question/i }));
      }

      expect(
        screen.queryByRole("button", { name: /add question/i }),
      ).not.toBeInTheDocument();
      expect(
        screen.getAllByRole("button", { name: /remove question/i }),
      ).toHaveLength(8);

      const removeButtons = screen.getAllByRole("button", {
        name: /remove question/i,
      });
      await user.click(removeButtons[0]);

      expect(
        screen.getByRole("button", { name: /add question/i }),
      ).toBeInTheDocument();
    });
  });

  describe("state reset across job changes", () => {
    it("restarts at stage step when reopened with a different non-Applied job", async () => {
      const user = userEvent.setup();
      const ref: { setJob: ((j: Job | null) => void) | null } = { setJob: null };

      function Wrapper() {
        const [job, setJob] = useState<Job | null>(
          makeJob({ id: "job-a", status: "applied" }),
        );
        useEffect(() => {
          ref.setJob = setJob;
        }, []);
        return (
          <DiscardDialog
            open={job !== null}
            onOpenChange={() => {}}
            job={job}
            onConfirm={vi.fn()}
          />
        );
      }

      render(<Wrapper />);

      expect(
        screen.getByRole("button", { name: /^discard/i }),
      ).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: /^rejected/i }));
      expect(
        screen.getByRole("button", { name: /add question/i }),
      ).toBeInTheDocument();

      act(() => {
        ref.setJob!(
          makeJob({
            id: "job-b",
            company: "Bravo",
            status: "interviewing",
            pipeline: makePipeline(),
            currentStageId: "stg-tech",
          }),
        );
      });

      expect(
        screen.getByText(/which stage were you rejected at/i),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: /add question/i }),
      ).not.toBeInTheDocument();
    });
  });

  describe("category selector", () => {
    it("renders the selector with No category by default in debrief", async () => {
      const user = userEvent.setup();
      render(<Harness />);

      await user.click(screen.getByRole("button", { name: /^rejected/i }));
      await user.click(screen.getByRole("button", { name: /add question/i }));

      const trigger = screen.getByRole("combobox", { name: /category/i });
      expect(trigger).toHaveTextContent(/no category/i);
    });

    it("category id is included in the confirmed payload", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(<Harness onConfirm={onConfirm} />);

      await user.click(screen.getByRole("button", { name: /^rejected/i }));
      await user.click(screen.getByRole("button", { name: /add question/i }));

      await user.type(
        screen.getByPlaceholderText("Question they asked"),
        "Reverse a linked list?",
      );
      await user.type(
        screen.getByPlaceholderText(/what should the answer have been/i),
        "Iterate with prev/next pointers.",
      );

      const trigger = screen.getByRole("combobox", { name: /category/i });
      fireEvent.click(trigger);
      const algorithmsOption = await screen.findByRole("option", {
        name: /algorithms/i,
      });
      fireEvent.click(algorithmsOption);

      await user.click(screen.getByRole("button", { name: /^confirm$/i }));

      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onConfirm).toHaveBeenCalledWith({
        stageId: null,
        sentToLevelUp: true,
        questions: [
          {
            categoryId: "algorithms",
            stageId: null,
            stageName: null,
            question: "Reverse a linked list?",
            answer: "Iterate with prev/next pointers.",
            },
        ],
      });
    });
  });
});
