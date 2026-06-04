import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { useEffect, useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "@/i18n";
import { DiscardDialog } from "@/pages/Board/components/DiscardDialog";
import type {
  Job,
  JobOutcome,
  JobStatus,
  PipelineStage,
} from "@/pages/Board/types";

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
  if (!Element.prototype.scrollTo) {
    Element.prototype.scrollTo = vi.fn();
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
  status: opts.status ?? "interviewing",
  pipeline: opts.pipeline ?? makePipeline(),
  currentStageId: opts.currentStageId ?? "stg-phone",
  createdAt: "2026-04-01T00:00:00.000Z",
  updatedAt: "2026-04-01T00:00:00.000Z",
});

interface HarnessProps {
  initialOpen?: boolean;
  onConfirm?: (outcome: JobOutcome) => void;
  job?: Job | null;
}

function Harness({
  initialOpen = true,
  onConfirm = vi.fn() as (outcome: JobOutcome) => void,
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
  describe("prompt step", () => {
    it("opens on the prompt step with the company-specific title and two action buttons", () => {
      render(<Harness />);

      expect(screen.getByText(/remove acme\?/i)).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /^discardremove without follow-up/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      ).toBeInTheDocument();
    });

    it("clicking Discard calls onConfirm with a discarded outcome", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(<Harness onConfirm={onConfirm} />);

      await user.click(screen.getByRole("button", { name: /^discardremove without follow-up/i }));

      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onConfirm).toHaveBeenCalledWith(
        expect.objectContaining({ kind: "discarded", stageId: "stg-phone" }),
      );
    });

    it("clicking Discard on an interviewing job captures the current stage as the outcome stageId", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(
        <Harness
          job={makeJob({
            status: "interviewing",
            pipeline: makePipeline(),
            currentStageId: "stg-tech",
          })}
          onConfirm={onConfirm}
        />,
      );

      await user.click(
        screen.getByRole("button", { name: /^discardremove without follow-up/i }),
      );

      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onConfirm).toHaveBeenCalledWith(
        expect.objectContaining({ kind: "discarded", stageId: "stg-tech" }),
      );
    });

    it("clicking Discard includes a string timestamp on the discarded outcome", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(<Harness onConfirm={onConfirm} />);

      await user.click(
        screen.getByRole("button", { name: /^discardremove without follow-up/i }),
      );

      expect(onConfirm).toHaveBeenCalledWith(
        expect.objectContaining({ kind: "discarded", at: expect.any(String) }),
      );
    });

    it("clicking Discard on an applied job emits a discarded outcome with no stage", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(
        <Harness
          job={makeJob({
            status: "applied",
            pipeline: [],
            currentStageId: null,
          })}
          onConfirm={onConfirm}
        />,
      );

      await user.click(
        screen.getByRole("button", { name: /^discardremove without follow-up/i }),
      );

      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onConfirm).toHaveBeenCalledWith(
        expect.objectContaining({ kind: "discarded", stageId: null }),
      );
    });

    it("clicking Mark as rejected on a job with pipeline advances to the stage step", async () => {
      const user = userEvent.setup();
      render(<Harness />);

      await user.click(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      );

      expect(
        screen.getByText(/which stage were you rejected at/i),
      ).toBeInTheDocument();
    });
  });

  describe("Interviewing job - stage step", () => {
    it("after Mark as rejected the stage step shows current stage pre-selected", async () => {
      const user = userEvent.setup();
      render(
        <Harness
          job={makeJob({
            status: "interviewing",
            pipeline: makePipeline(),
            currentStageId: "stg-tech",
          })}
        />,
      );

      await user.click(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      );

      expect(
        screen.getByText(/which stage were you rejected at/i),
      ).toBeInTheDocument();
      const continueButton = screen.getByRole("button", {
        name: /^continue$/i,
      });
      expect(continueButton).not.toBeDisabled();
    });

    it("Back from the stage step returns to the prompt and preserves the chosen stage on re-advance", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(
        <Harness
          job={makeJob({
            status: "interviewing",
            pipeline: makePipeline(),
            currentStageId: "stg-phone",
          })}
          onConfirm={onConfirm}
        />,
      );

      await user.click(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      );
      await user.click(screen.getByRole("button", { name: /tech interview/i }));
      await user.click(screen.getByRole("button", { name: /^back$/i }));

      expect(screen.getByText(/remove acme\?/i)).toBeInTheDocument();

      await user.click(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      );
      await user.click(screen.getByRole("button", { name: /^continue$/i }));
      await user.click(screen.getByRole("button", { name: /^confirm$/i }));

      expect(onConfirm).toHaveBeenCalledWith(
        expect.objectContaining({
          kind: "rejected",
          stageId: "stg-tech",
          sentToLevelUp: false,
          questions: [],
        }),
      );
    });

    it("clicking another stage row updates the selection so Continue stays enabled", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(
        <Harness
          job={makeJob({
            status: "interviewing",
            pipeline: makePipeline(),
            currentStageId: "stg-phone",
          })}
          onConfirm={onConfirm}
        />,
      );

      await user.click(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      );

      const continueButton = screen.getByRole("button", {
        name: /^continue$/i,
      });
      expect(continueButton).not.toBeDisabled();

      await user.click(screen.getByRole("button", { name: /tech interview/i }));
      expect(continueButton).not.toBeDisabled();

      await user.click(continueButton);
      await user.click(screen.getByRole("button", { name: /^confirm$/i }));

      expect(onConfirm).toHaveBeenCalledWith(
        expect.objectContaining({
          kind: "rejected",
          stageId: "stg-tech",
          sentToLevelUp: false,
          questions: [],
        }),
      );
    });

    it("debrief confirm with no questions emits a rejected outcome with stageId set and sentToLevelUp false", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(
        <Harness
          job={makeJob({
            status: "interviewing",
            pipeline: makePipeline(),
            currentStageId: "stg-phone",
          })}
          onConfirm={onConfirm}
        />,
      );

      await user.click(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      );
      await user.click(screen.getByRole("button", { name: /tech interview/i }));
      await user.click(screen.getByRole("button", { name: /^continue$/i }));
      await user.click(screen.getByRole("button", { name: /^confirm$/i }));

      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onConfirm).toHaveBeenCalledWith(
        expect.objectContaining({
          kind: "rejected",
          stageId: "stg-tech",
          sentToLevelUp: false,
          questions: [],
        }),
      );
    });

    it("rejected outcome carries a string timestamp on confirm", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(
        <Harness
          job={makeJob({
            status: "interviewing",
            pipeline: makePipeline(),
            currentStageId: "stg-phone",
          })}
          onConfirm={onConfirm}
        />,
      );

      await user.click(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      );
      await user.click(screen.getByRole("button", { name: /^continue$/i }));
      await user.click(screen.getByRole("button", { name: /^confirm$/i }));

      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onConfirm).toHaveBeenCalledWith(
        expect.objectContaining({ kind: "rejected", at: expect.any(String) }),
      );
    });

    it("debrief confirm with one Q&A carries stageId and stageName on the outcome and sentToLevelUp true", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(
        <Harness
          job={makeJob({
            status: "interviewing",
            pipeline: makePipeline(),
            currentStageId: "stg-phone",
          })}
          onConfirm={onConfirm}
        />,
      );

      await user.click(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      );
      await user.click(screen.getByRole("button", { name: /tech interview/i }));
      await user.click(screen.getByRole("button", { name: /^continue$/i }));
      await user.click(screen.getByRole("button", { name: /add question/i }));

      await user.type(
        screen.getByPlaceholderText("Question they asked you"),
        "Reverse a tree?",
      );
      await user.type(
        screen.getByPlaceholderText(/your answer or what you wished/i),
        "Recursion swap children.",
      );

      await user.click(screen.getByRole("button", { name: /^confirm$/i }));

      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onConfirm).toHaveBeenCalledWith(
        expect.objectContaining({
          kind: "rejected",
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
        }),
      );
    });
  });

  describe("Interviewing job with empty pipeline", () => {
    it("renders an empty-state hint and a Continue without stage button leading to the debrief", async () => {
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

      await user.click(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      );

      expect(
        screen.getByText(/no pipeline stages defined/i),
      ).toBeInTheDocument();

      await user.click(
        screen.getByRole("button", { name: /continue without stage/i }),
      );

      await user.click(screen.getByRole("button", { name: /^confirm$/i }));

      expect(onConfirm).toHaveBeenCalledWith(
        expect.objectContaining({
          kind: "rejected",
          stageId: null,
          sentToLevelUp: false,
          questions: [],
        }),
      );
    });
  });

  describe("debrief step navigation", () => {
    it("Back from debrief returns to stage step preserving the selected stage and drafted Q&A", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(
        <Harness
          job={makeJob({
            status: "interviewing",
            pipeline: makePipeline(),
            currentStageId: "stg-phone",
          })}
          onConfirm={onConfirm}
        />,
      );

      await user.click(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      );
      await user.click(screen.getByRole("button", { name: /tech interview/i }));
      await user.click(screen.getByRole("button", { name: /^continue$/i }));

      await user.click(screen.getByRole("button", { name: /add question/i }));
      await user.type(
        screen.getByPlaceholderText("Question they asked you"),
        "Drafted question",
      );
      await user.type(
        screen.getByPlaceholderText(/your answer or what you wished/i),
        "Drafted answer",
      );

      await user.click(screen.getByRole("button", { name: /^back$/i }));

      expect(
        screen.getByText(/which stage were you rejected at/i),
      ).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: /^continue$/i }));

      expect(
        screen.getByPlaceholderText("Question they asked you"),
      ).toHaveValue("Drafted question");
      expect(
        screen.getByPlaceholderText(/your answer or what you wished/i),
      ).toHaveValue("Drafted answer");

      await user.click(screen.getByRole("button", { name: /^confirm$/i }));

      expect(onConfirm).toHaveBeenCalledWith(
        expect.objectContaining({
          kind: "rejected",
          stageId: "stg-tech",
          sentToLevelUp: true,
          questions: [
            {
              categoryId: null,
              stageId: "stg-tech",
              stageName: "Tech Interview",
              question: "Drafted question",
              answer: "Drafted answer",
            },
          ],
        }),
      );
    });

    it("Back from debrief returns directly to the prompt when the pipeline has no stages", async () => {
      const user = userEvent.setup();
      render(
        <Harness
          job={makeJob({
            status: "interviewing",
            pipeline: [],
            currentStageId: null,
          })}
        />,
      );

      await user.click(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      );
      await user.click(
        screen.getByRole("button", { name: /continue without stage/i }),
      );

      await user.click(screen.getByRole("button", { name: /^back$/i }));

      expect(screen.getByText(/remove acme\?/i)).toBeInTheDocument();
      expect(
        screen.queryByText(/which stage were you rejected at/i),
      ).not.toBeInTheDocument();
    });
  });

  describe("debrief validation", () => {
    it("blocks Confirm and marks empty question as aria-invalid when answer has text", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(<Harness onConfirm={onConfirm} />);

      await user.click(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      );
      await user.click(screen.getByRole("button", { name: /^continue$/i }));
      await user.click(screen.getByRole("button", { name: /add question/i }));

      const answer = screen.getByPlaceholderText(
        /your answer or what you wished/i,
      );
      await user.type(answer, "Some answer text.");

      await user.click(screen.getByRole("button", { name: /^confirm$/i }));

      expect(onConfirm).not.toHaveBeenCalled();
      const question = screen.getByPlaceholderText("Question they asked you");
      expect(question).toHaveAttribute("aria-invalid", "true");
    });

    it("treats whitespace-only fields as invalid", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(<Harness onConfirm={onConfirm} />);

      await user.click(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      );
      await user.click(screen.getByRole("button", { name: /^continue$/i }));
      await user.click(screen.getByRole("button", { name: /add question/i }));

      const question = screen.getByPlaceholderText("Question they asked you");
      const answer = screen.getByPlaceholderText(
        /your answer or what you wished/i,
      );
      await user.type(question, "   ");
      await user.type(answer, "   ");

      await user.click(screen.getByRole("button", { name: /^confirm$/i }));

      expect(onConfirm).not.toHaveBeenCalled();
      expect(question).toHaveAttribute("aria-invalid", "true");
      expect(answer).toHaveAttribute("aria-invalid", "true");
    });
  });

  describe("10-question limit", () => {
    it("hides the Add question button at 10 pairs and restores it after removing one", async () => {
      const user = userEvent.setup();
      render(<Harness />);

      await user.click(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      );
      await user.click(screen.getByRole("button", { name: /^continue$/i }));

      for (let i = 0; i < 10; i++) {
        await user.click(screen.getByRole("button", { name: /add question/i }));
      }

      expect(
        screen.queryByRole("button", { name: /add question/i }),
      ).not.toBeInTheDocument();
      expect(
        screen.getAllByRole("button", { name: /remove question/i }),
      ).toHaveLength(10);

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
    it("restarts at the prompt step when reopened with a different job", async () => {
      const user = userEvent.setup();
      const ref: { setJob: ((j: Job | null) => void) | null } = { setJob: null };

      function Wrapper() {
        const [job, setJob] = useState<Job | null>(
          makeJob({
            id: "job-a",
            status: "interviewing",
            pipeline: makePipeline(),
            currentStageId: "stg-phone",
          }),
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

      await user.click(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      );
      expect(
        screen.getByText(/which stage were you rejected at/i),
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

      expect(screen.getByText(/remove bravo\?/i)).toBeInTheDocument();
      expect(
        screen.queryByText(/which stage were you rejected at/i),
      ).not.toBeInTheDocument();
    });
  });

  describe("category selector", () => {
    it("renders the selector with No category by default in debrief", async () => {
      const user = userEvent.setup();
      render(<Harness />);

      await user.click(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      );
      await user.click(screen.getByRole("button", { name: /^continue$/i }));
      await user.click(screen.getByRole("button", { name: /add question/i }));

      const trigger = screen.getByRole("combobox", { name: /category/i });
      expect(trigger).toHaveTextContent(/no category/i);
    });

    it("category id is included in the confirmed outcome", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(<Harness onConfirm={onConfirm} />);

      await user.click(
        screen.getByRole("button", { name: /^mark as rejectedsave questions to levelup/i }),
      );
      await user.click(screen.getByRole("button", { name: /^continue$/i }));
      await user.click(screen.getByRole("button", { name: /add question/i }));

      await user.type(
        screen.getByPlaceholderText("Question they asked you"),
        "Reverse a linked list?",
      );
      await user.type(
        screen.getByPlaceholderText(/your answer or what you wished/i),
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
      expect(onConfirm).toHaveBeenCalledWith(
        expect.objectContaining({
          kind: "rejected",
          stageId: "stg-phone",
          sentToLevelUp: true,
          questions: [
            {
              categoryId: "algorithms",
              stageId: "stg-phone",
              stageName: "Phone Screen",
              question: "Reverse a linked list?",
              answer: "Iterate with prev/next pointers.",
            },
          ],
        }),
      );
    });
  });
});
