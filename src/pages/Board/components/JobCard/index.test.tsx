import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DndContext } from "@dnd-kit/core";
import { SortableContext } from "@dnd-kit/sortable";
import i18n from "@/i18n";
import { JobCard } from "@/pages/Board/components/JobCard";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { Job } from "@/pages/Board/types";

beforeAll(async () => {
  if (!i18n.isInitialized) {
    await new Promise<void>((resolve) => {
      i18n.on("initialized", () => resolve());
    });
  }
});

beforeEach(async () => {
  await i18n.changeLanguage("en");
});

afterEach(async () => {
  await i18n.changeLanguage("en");
});

const makeJob = (overrides: Partial<Job> = {}): Job => ({
  id: "job-1",
  company: "Acme",
  title: "Frontend Engineer",
  description: "",
  requiredSkills: [],
  niceToHaveSkills: [],
  status: "applied",
  pipeline: [],
  currentStageId: null,
  createdAt: "2026-04-01T00:00:00.000Z",
  updatedAt: "2026-04-01T00:00:00.000Z",
  fromJobMatch: false,
  ...overrides,
});

function renderCard(job: Job, onClick?: () => void, dragging?: boolean) {
  return render(
    <TooltipProvider>
      <DndContext>
        <SortableContext items={[job.id]}>
          <JobCard job={job} onClick={onClick} dragging={dragging} />
        </SortableContext>
      </DndContext>
    </TooltipProvider>,
  );
}

describe("JobCard", () => {
  describe("compact variant (status = applied)", () => {
    it("renders company and title only", () => {
      renderCard(
        makeJob({
          company: "Stripe",
          title: "Senior Frontend Engineer",
          requiredSkills: [{ name: "React", variant: "neutral" }],
        }),
      );

      expect(screen.getByText("Stripe")).toBeInTheDocument();
      expect(screen.getByText("Senior Frontend Engineer")).toBeInTheDocument();
      expect(screen.queryByText("React")).not.toBeInTheDocument();
    });

    it("does not render the fit pill", () => {
      renderCard(makeJob({ fitScore: 78 }));

      expect(screen.queryByText(/% fit/)).not.toBeInTheDocument();
      expect(screen.queryByText("Not analyzed")).not.toBeInTheDocument();
    });

    it("does not render a date", () => {
      const { container } = renderCard(
        makeJob({ updatedAt: "2026-04-15T12:00:00.000Z" }),
      );

      expect(container.querySelector("time")).toBeNull();
    });

    it("does not render the pipeline progress block", () => {
      renderCard(
        makeJob({
          pipeline: [{ id: "s1", name: "Recruiter" }],
          currentStageId: "s1",
        }),
      );

      expect(screen.queryByText(/Round/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/No pipeline defined/i)).not.toBeInTheDocument();
      expect(
        screen.queryByText(/All stages complete/i),
      ).not.toBeInTheDocument();
    });

    it("calls onClick when the card body is clicked", () => {
      const onClick = vi.fn();
      renderCard(makeJob(), onClick);

      fireEvent.click(screen.getByText("Acme"));

      expect(onClick).toHaveBeenCalledTimes(1);
    });

  });

  describe("full variant (status = interviewing)", () => {
    const baseInterviewing = (overrides: Partial<Job> = {}): Job =>
      makeJob({
        status: "interviewing",
        pipeline: [
          { id: "s1", name: "Recruiter", completedAt: "2026-04-10T00:00:00.000Z" },
          { id: "s2", name: "Coding round" },
          { id: "s3", name: "System design" },
        ],
        currentStageId: "s2",
        updatedAt: "2026-04-15T12:00:00.000Z",
        createdAt: "2026-04-15T12:00:00.000Z",
        ...overrides,
      });

    it("renders the round-of-total label and current stage name", () => {
      renderCard(baseInterviewing());

      expect(screen.getByText(/Round 2 of 3: Coding round/)).toBeInTheDocument();
    });

    it("renders one dot per pipeline stage", () => {
      const { container } = renderCard(baseInterviewing());

      const dots = container.querySelectorAll(
        "span.w-1\\.5.h-1\\.5.rounded-full[aria-hidden='true']",
      );
      expect(dots).toHaveLength(3);
    });

    it("renders the fit pill on the full variant", () => {
      renderCard(baseInterviewing({ fitScore: 78 }));

      expect(screen.getByText("78% fit")).toBeInTheDocument();
    });

    it("renders a date in the bottom right", () => {
      const { container } = renderCard(baseInterviewing());

      expect(container.querySelector("time")).not.toBeNull();
    });

    it("renders 'No pipeline defined' when pipeline is empty", () => {
      const { container } = renderCard(
        baseInterviewing({ pipeline: [], currentStageId: null }),
      );

      expect(screen.getByText("No pipeline defined")).toBeInTheDocument();
      const dots = container.querySelectorAll(
        "span.w-1\\.5.h-1\\.5.rounded-full[aria-hidden='true']",
      );
      expect(dots).toHaveLength(0);
    });

    it("renders 'All stages complete' header when currentStageId is null and pipeline has stages", () => {
      const { container } = renderCard(
        baseInterviewing({
          pipeline: [
            { id: "s1", name: "Recruiter", completedAt: "2026-04-10T00:00:00.000Z" },
            { id: "s2", name: "Coding round", completedAt: "2026-04-12T00:00:00.000Z" },
          ],
          currentStageId: null,
        }),
      );

      expect(screen.getByText("All stages complete")).toBeInTheDocument();
      const dots = container.querySelectorAll(
        "span.w-1\\.5.h-1\\.5.rounded-full[aria-hidden='true']",
      );
      expect(dots).toHaveLength(2);
    });
  });

  describe("full variant (status = offer)", () => {
    it("renders the pipeline progress block", () => {
      renderCard(
        makeJob({
          status: "offer",
          pipeline: [
            { id: "s1", name: "Recruiter", completedAt: "2026-04-10T00:00:00.000Z" },
            { id: "s2", name: "Coding", completedAt: "2026-04-12T00:00:00.000Z" },
          ],
          currentStageId: null,
        }),
      );

      expect(screen.getByText("All stages complete")).toBeInTheDocument();
    });
  });

  describe("ghosting alert", () => {
    it("shows the ghosting alert when createdAt is older than 7 days and pipeline has no completed stages", () => {
      const eightDaysAgo = new Date(Date.now() - 8 * 86_400_000).toISOString();
      const today = new Date().toISOString();
      renderCard(
        makeJob({
          status: "interviewing",
          pipeline: [],
          createdAt: eightDaysAgo,
          updatedAt: today,
        }),
      );

      expect(screen.getByLabelText(/hasn't moved/i)).toBeInTheDocument();
    });

    it("does not show the ghosting alert when latest completedAt is recent even if createdAt is old", () => {
      const today = new Date().toISOString();
      const thirtyDaysAgo = new Date(
        Date.now() - 30 * 86_400_000,
      ).toISOString();
      renderCard(
        makeJob({
          status: "interviewing",
          pipeline: [{ id: "s1", name: "Recruiter", completedAt: today }],
          currentStageId: null,
          createdAt: thirtyDaysAgo,
          updatedAt: thirtyDaysAgo,
        }),
      );

      expect(
        screen.queryByLabelText(/hasn't moved/i),
      ).not.toBeInTheDocument();
    });

    it("shows the ghosting alert when status is 'offer' and last passed stage is stale", () => {
      const thirtyDaysAgo = new Date(
        Date.now() - 30 * 86_400_000,
      ).toISOString();
      renderCard(
        makeJob({
          status: "offer",
          createdAt: thirtyDaysAgo,
          updatedAt: thirtyDaysAgo,
          pipeline: [
            { id: "s1", name: "Recruiter", completedAt: thirtyDaysAgo },
          ],
          currentStageId: null,
        }),
      );

      expect(screen.getByLabelText(/hasn't moved/i)).toBeInTheDocument();
    });

    it("does not show the ghosting alert when status is 'offer' and last passed stage is recent", () => {
      const twoDaysAgo = new Date(Date.now() - 2 * 86_400_000).toISOString();
      const thirtyDaysAgo = new Date(
        Date.now() - 30 * 86_400_000,
      ).toISOString();
      renderCard(
        makeJob({
          status: "offer",
          createdAt: thirtyDaysAgo,
          updatedAt: twoDaysAgo,
          pipeline: [
            { id: "s1", name: "Recruiter", completedAt: twoDaysAgo },
          ],
          currentStageId: null,
        }),
      );

      expect(
        screen.queryByLabelText(/hasn't moved/i),
      ).not.toBeInTheDocument();
    });

    it("does not show the ghosting alert on the drag overlay clone", () => {
      const thirtyDaysAgo = new Date(
        Date.now() - 30 * 86_400_000,
      ).toISOString();
      renderCard(
        makeJob({
          status: "interviewing",
          createdAt: thirtyDaysAgo,
          updatedAt: thirtyDaysAgo,
          pipeline: [
            { id: "s1", name: "Recruiter", completedAt: thirtyDaysAgo },
          ],
        }),
        undefined,
        true,
      );

      expect(
        screen.queryByLabelText(/hasn't moved/i),
      ).not.toBeInTheDocument();
    });
  });
});
