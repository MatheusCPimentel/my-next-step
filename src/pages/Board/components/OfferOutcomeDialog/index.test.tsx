import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "@/i18n";
import { OfferOutcomeDialog } from "@/pages/Board/components/OfferOutcomeDialog";
import { DECLINE_REASON_MAX } from "@/pages/Board/components/OfferOutcomeDialog/helpers";
import type { Job, JobOutcome, JobStatus } from "@/pages/Board/types";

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

interface MakeJobOpts {
  id?: string;
  company?: string;
  status?: JobStatus;
}

const makeJob = (opts: MakeJobOpts = {}): Job => ({
  id: opts.id ?? "job-1",
  company: opts.company ?? "Acme",
  title: "Engineer",
  description: "",
  requiredSkills: [],
  niceToHaveSkills: [],
  status: opts.status ?? "offer",
  pipeline: [],
  currentStageId: null,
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
  return (
    <OfferOutcomeDialog
      open={initialOpen}
      onOpenChange={vi.fn()}
      job={job}
      onConfirm={onConfirm}
    />
  );
}

const declineTextarea = () =>
  screen.getByPlaceholderText(/compensation, location, team fit/i);

describe("OfferOutcomeDialog", () => {
  describe("decision step", () => {
    it("emits an accepted outcome immediately without a second step", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(<Harness onConfirm={onConfirm} />);

      await user.click(
        screen.getByRole("button", { name: /accepted the offer/i }),
      );

      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onConfirm).toHaveBeenCalledWith(
        expect.objectContaining({
          kind: "offer",
          decision: { type: "accepted" },
          at: expect.any(String),
        }),
      );
      expect(
        screen.queryByPlaceholderText(/compensation, location, team fit/i),
      ).not.toBeInTheDocument();
    });

    it("advances to the reason step when declining without emitting yet", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(<Harness onConfirm={onConfirm} />);

      await user.click(
        screen.getByRole("button", { name: /declined the offer/i }),
      );

      expect(screen.getByText(/why did you decline\?/i)).toBeInTheDocument();
      expect(declineTextarea()).toBeInTheDocument();
      expect(onConfirm).not.toHaveBeenCalled();
    });
  });

  describe("decline reason step", () => {
    it("keeps Confirm disabled while the reason is empty", async () => {
      const user = userEvent.setup();
      render(<Harness />);

      await user.click(
        screen.getByRole("button", { name: /declined the offer/i }),
      );

      expect(screen.getByRole("button", { name: /^confirm$/i })).toBeDisabled();
    });

    it("keeps Confirm disabled when the reason is only whitespace", async () => {
      const user = userEvent.setup();
      render(<Harness />);

      await user.click(
        screen.getByRole("button", { name: /declined the offer/i }),
      );
      await user.type(declineTextarea(), "   ");

      expect(screen.getByRole("button", { name: /^confirm$/i })).toBeDisabled();
    });

    it("keeps Confirm disabled when the reason exceeds the character limit", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(<Harness onConfirm={onConfirm} />);

      await user.click(
        screen.getByRole("button", { name: /declined the offer/i }),
      );
      fireEvent.change(declineTextarea(), {
        target: { value: "a".repeat(DECLINE_REASON_MAX + 1) },
      });

      const confirmButton = screen.getByRole("button", { name: /^confirm$/i });
      expect(confirmButton).toBeDisabled();

      await user.click(confirmButton);
      expect(onConfirm).not.toHaveBeenCalled();
    });

    it("emits a declined outcome with the trimmed reason on Confirm", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(<Harness onConfirm={onConfirm} />);

      await user.click(
        screen.getByRole("button", { name: /declined the offer/i }),
      );
      await user.type(declineTextarea(), "  Compensation too low  ");
      await user.click(screen.getByRole("button", { name: /^confirm$/i }));

      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(onConfirm).toHaveBeenCalledWith(
        expect.objectContaining({
          kind: "offer",
          decision: { type: "declined", reason: "Compensation too low" },
          at: expect.any(String),
        }),
      );
    });

    it("preserves the typed reason across Back and returning to the reason step", async () => {
      const user = userEvent.setup();
      render(<Harness />);

      await user.click(
        screen.getByRole("button", { name: /declined the offer/i }),
      );
      await user.type(declineTextarea(), "Better remote policy elsewhere");
      await user.click(screen.getByRole("button", { name: /^back$/i }));
      await user.click(
        screen.getByRole("button", { name: /declined the offer/i }),
      );

      expect(declineTextarea()).toHaveValue("Better remote policy elsewhere");
    });
  });

  describe("state reset across job changes", () => {
    it("restarts on the decision step with a cleared reason when reopened with a different job", async () => {
      const user = userEvent.setup();
      const ref: { setJob: ((j: Job | null) => void) | null } = {
        setJob: null,
      };

      function Wrapper() {
        const [job, setJob] = useState<Job | null>(makeJob({ id: "job-a" }));
        ref.setJob = setJob;
        return (
          <OfferOutcomeDialog
            open
            onOpenChange={vi.fn()}
            job={job}
            onConfirm={vi.fn()}
          />
        );
      }

      render(<Wrapper />);

      await user.click(
        screen.getByRole("button", { name: /declined the offer/i }),
      );
      await user.type(declineTextarea(), "leftover reason");

      act(() => {
        ref.setJob!(makeJob({ id: "job-b", company: "Bravo" }));
      });

      expect(
        screen.queryByPlaceholderText(/compensation, location, team fit/i),
      ).not.toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /declined the offer/i }),
      ).toBeInTheDocument();
    });

    it("clears a drafted reason after reopening with a different job and re-declining", async () => {
      const user = userEvent.setup();
      const ref: { setJob: ((j: Job | null) => void) | null } = {
        setJob: null,
      };

      function Wrapper() {
        const [job, setJob] = useState<Job | null>(makeJob({ id: "job-a" }));
        ref.setJob = setJob;
        return (
          <OfferOutcomeDialog
            open
            onOpenChange={vi.fn()}
            job={job}
            onConfirm={vi.fn()}
          />
        );
      }

      render(<Wrapper />);

      await user.click(
        screen.getByRole("button", { name: /declined the offer/i }),
      );
      await user.type(declineTextarea(), "leftover reason");

      act(() => {
        ref.setJob!(makeJob({ id: "job-b", company: "Bravo" }));
      });

      await user.click(
        screen.getByRole("button", { name: /declined the offer/i }),
      );

      expect(declineTextarea()).toHaveValue("");
    });
  });

  describe("closing without a decision", () => {
    it("does not emit an outcome when the dialog is closed", () => {
      const onConfirm = vi.fn();
      const { rerender } = render(
        <OfferOutcomeDialog
          open
          onOpenChange={vi.fn()}
          job={makeJob()}
          onConfirm={onConfirm}
        />,
      );

      rerender(
        <OfferOutcomeDialog
          open={false}
          onOpenChange={vi.fn()}
          job={makeJob()}
          onConfirm={onConfirm}
        />,
      );

      expect(onConfirm).not.toHaveBeenCalled();
    });
  });
});
