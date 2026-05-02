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
  it("renders the title and company", () => {
    renderCard(
      makeJob({ company: "Stripe", title: "Senior Frontend Engineer" }),
    );

    expect(screen.getByText("Stripe")).toBeInTheDocument();
    expect(screen.getByText("Senior Frontend Engineer")).toBeInTheDocument();
  });

  it("shows the fit score pill when fitScore is set", () => {
    renderCard(makeJob({ fitScore: 78 }));

    expect(screen.getByText("78% fit")).toBeInTheDocument();
    expect(screen.queryByText("Not analyzed")).not.toBeInTheDocument();
  });

  it("renders '0% fit' (not 'Not analyzed') when fitScore is exactly 0", () => {
    renderCard(makeJob({ fitScore: 0 }));

    expect(screen.getByText("0% fit")).toBeInTheDocument();
    expect(screen.queryByText("Not analyzed")).not.toBeInTheDocument();
  });

  it("shows the Not analyzed pill when fitScore is missing", () => {
    renderCard(makeJob({ fitScore: undefined }));

    expect(screen.getByText("Not analyzed")).toBeInTheDocument();
    expect(screen.queryByText(/% fit/)).not.toBeInTheDocument();
  });

  it("calls onClick when the card body is clicked", () => {
    const onClick = vi.fn();
    renderCard(makeJob(), onClick);

    fireEvent.click(screen.getByText("Acme"));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders a short month-day date derived from updatedAt", () => {
    renderCard(
      makeJob({
        updatedAt: "2026-04-15T12:00:00.000Z",
        createdAt: "2026-04-15T12:00:00.000Z",
      }),
    );

    expect(screen.getByText("Apr 15")).toBeInTheDocument();
  });

  it("falls back to createdAt when updatedAt is missing", () => {
    const job = makeJob({
      createdAt: "2026-03-08T12:00:00.000Z",
    });
    delete (job as Partial<Job>).updatedAt;

    renderCard(job);

    expect(screen.getByText("Mar 8")).toBeInTheDocument();
  });

  it("renders all skills when there are 4 or fewer", () => {
    renderCard(
      makeJob({
        requiredSkills: [
          { name: "React", variant: "neutral" },
          { name: "TypeScript", variant: "neutral" },
          { name: "CSS", variant: "neutral" },
          { name: "Testing", variant: "neutral" },
        ],
      }),
    );

    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("TypeScript")).toBeInTheDocument();
    expect(screen.getByText("CSS")).toBeInTheDocument();
    expect(screen.getByText("Testing")).toBeInTheDocument();
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });

  it("caps the visible skills at 4 and appends a +N pill for the rest", () => {
    renderCard(
      makeJob({
        requiredSkills: [
          { name: "React", variant: "neutral" },
          { name: "TypeScript", variant: "neutral" },
          { name: "CSS", variant: "neutral" },
          { name: "Testing", variant: "neutral" },
          { name: "Node", variant: "neutral" },
          { name: "GraphQL", variant: "neutral" },
          { name: "Docker", variant: "neutral" },
        ],
      }),
    );

    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("TypeScript")).toBeInTheDocument();
    expect(screen.getByText("CSS")).toBeInTheDocument();
    expect(screen.getByText("Testing")).toBeInTheDocument();
    expect(screen.queryByText("Node")).not.toBeInTheDocument();
    expect(screen.queryByText("GraphQL")).not.toBeInTheDocument();
    expect(screen.queryByText("Docker")).not.toBeInTheDocument();
    expect(screen.getByText("+3")).toBeInTheDocument();
  });

  it("shows a +1 pill when there are exactly 5 skills", () => {
    renderCard(
      makeJob({
        requiredSkills: [
          { name: "React", variant: "neutral" },
          { name: "TypeScript", variant: "neutral" },
          { name: "CSS", variant: "neutral" },
          { name: "Testing", variant: "neutral" },
          { name: "Node", variant: "neutral" },
        ],
      }),
    );

    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("TypeScript")).toBeInTheDocument();
    expect(screen.getByText("CSS")).toBeInTheDocument();
    expect(screen.getByText("Testing")).toBeInTheDocument();
    expect(screen.queryByText("Node")).not.toBeInTheDocument();
    expect(screen.getByText("+1")).toBeInTheDocument();
  });

  describe("ghosting alert", () => {
    it("shows the ghosting alert when the latest stage date is older than 7 days", () => {
      const eightDaysAgo = new Date(
        Date.now() - 8 * 86_400_000,
      ).toISOString();
      renderCard(
        makeJob({
          status: "interviewing",
          updatedAt: eightDaysAgo,
          pipeline: [
            { id: "s1", name: "Recruiter", completedAt: eightDaysAgo },
          ],
        }),
      );

      expect(
        screen.getByLabelText(/hasn't moved/i),
      ).toBeInTheDocument();
    });

    it("does not show the ghosting alert when the latest stage date is within the last 7 days", () => {
      const threeDaysAgo = new Date(
        Date.now() - 3 * 86_400_000,
      ).toISOString();
      renderCard(
        makeJob({
          status: "interviewing",
          updatedAt: threeDaysAgo,
          pipeline: [
            { id: "s1", name: "Recruiter", completedAt: threeDaysAgo },
          ],
        }),
      );

      expect(
        screen.queryByLabelText(/hasn't moved/i),
      ).not.toBeInTheDocument();
    });

    it("does not show the ghosting alert when the column is 'offer'", () => {
      const thirtyDaysAgo = new Date(
        Date.now() - 30 * 86_400_000,
      ).toISOString();
      renderCard(
        makeJob({
          status: "offer",
          updatedAt: thirtyDaysAgo,
          pipeline: [
            { id: "s1", name: "Recruiter", completedAt: thirtyDaysAgo },
          ],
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
