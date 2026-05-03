import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "@/i18n";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Board } from "@/pages/Board";
import { INITIAL_JOBS } from "@/pages/Board/mockData";

beforeAll(async () => {
  if (!i18n.isInitialized) {
    await new Promise<void>((resolve) => {
      i18n.on("initialized", () => resolve());
    });
  }
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
  if (!Element.prototype.hasPointerCapture) {
    Element.prototype.hasPointerCapture = () => false;
  }
  if (!Element.prototype.releasePointerCapture) {
    Element.prototype.releasePointerCapture = () => {};
  }
});

beforeEach(async () => {
  await i18n.changeLanguage("en");
});

afterEach(async () => {
  await i18n.changeLanguage("en");
});

function renderBoard() {
  return render(
    <TooltipProvider>
      <Board />
    </TooltipProvider>,
  );
}

describe("Board (page)", () => {
  it("renders all three column headers in spec order (Applied, Interviewing, Offer)", () => {
    renderBoard();

    const applied = screen.getByText(/^applied$/i);
    const interviewing = screen.getByText(/^interviewing$/i);
    const offer = screen.getByText(/^offer$/i);

    expect(
      applied.compareDocumentPosition(interviewing) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      interviewing.compareDocumentPosition(offer) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("renders the recent (within 14 days) Applied jobs from the mock data in the document", () => {
    renderBoard();

    const recentApplied = INITIAL_JOBS.filter(
      (j) =>
        j.status === "applied" &&
        !j.rejection &&
        Date.now() - new Date(j.createdAt).getTime() < 14 * 86_400_000,
    );
    expect(recentApplied.length).toBeGreaterThan(0);
    for (const job of recentApplied) {
      expect(screen.getByText(job.company)).toBeInTheDocument();
    }
  });

  it("hides Applied jobs older than 14 days with no pipeline from the column", () => {
    renderBoard();

    const olderApplied = INITIAL_JOBS.filter(
      (j) =>
        j.status === "applied" &&
        !j.rejection &&
        j.pipeline.length === 0 &&
        Date.now() - new Date(j.createdAt).getTime() > 14 * 86_400_000,
    );
    expect(olderApplied.length).toBeGreaterThan(0);
    for (const job of olderApplied) {
      expect(screen.queryByText(job.company)).not.toBeInTheDocument();
    }
  });

  it("renders the older-applications-hidden footer when Applied has older jobs", () => {
    renderBoard();

    const olderCount = INITIAL_JOBS.filter(
      (j) =>
        j.status === "applied" &&
        !j.rejection &&
        j.pipeline.length === 0 &&
        Date.now() - new Date(j.createdAt).getTime() > 14 * 86_400_000,
    ).length;
    expect(olderCount).toBeGreaterThan(0);
    const expected =
      olderCount === 1
        ? `${olderCount} older application hidden`
        : `${olderCount} older applications hidden`;
    expect(screen.getByText(expected)).toBeInTheDocument();
  });

  it("keeps an Applied job with a non-empty pipeline visible even when older than 14 days", async () => {
    vi.resetModules();
    vi.doMock("@/pages/Board/mockData", () => ({
      INITIAL_JOBS: [
        {
          id: "old-with-pipeline",
          company: "PipelineKept",
          title: "Engineer",
          description: "",
          requiredSkills: [],
          niceToHaveSkills: [],
          status: "applied",
          pipeline: [{ id: "stage-1", name: "Recruiter call" }],
          currentStageId: null,
          fromJobMatch: false,
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
        },
      ],
    }));
    const { Board: BoardWithCustomJobs } = await import("@/pages/Board");

    render(
      <TooltipProvider>
        <BoardWithCustomJobs />
      </TooltipProvider>,
    );

    expect(screen.getByText("PipelineKept")).toBeInTheDocument();
    expect(screen.queryByText(/older application/i)).not.toBeInTheDocument();

    vi.doUnmock("@/pages/Board/mockData");
  });

  it("filters Applied jobs by company when typing in the search input", async () => {
    const user = userEvent.setup();
    renderBoard();

    const labelButton = screen.getByRole("button", { name: /^applied$/i });
    await user.click(labelButton);

    const input = screen.getByPlaceholderText(/type the company name/i);
    await user.type(input, "Linear");

    expect(screen.getByText("Linear")).toBeInTheDocument();
  });

  it("does not let Applied search hide jobs in Interviewing or Offer columns", async () => {
    const user = userEvent.setup();
    renderBoard();

    const labelButton = screen.getByRole("button", { name: /^applied$/i });
    await user.click(labelButton);

    const input = screen.getByPlaceholderText(/type the company name/i);
    await user.type(input, "zzznomatch");

    const interviewingJobs = INITIAL_JOBS.filter(
      (j) => j.status === "interviewing" && !j.rejection,
    );
    const offerJobs = INITIAL_JOBS.filter(
      (j) => j.status === "offer" && !j.rejection,
    );
    for (const job of [...interviewingJobs, ...offerJobs]) {
      expect(screen.getByText(job.company)).toBeInTheDocument();
    }
  });

  it("renders the Interviewing and Offer jobs from the mock data in the document", () => {
    renderBoard();

    const interviewingJobs = INITIAL_JOBS.filter(
      (j) => j.status === "interviewing" && !j.rejection,
    );
    const offerJobs = INITIAL_JOBS.filter(
      (j) => j.status === "offer" && !j.rejection,
    );

    for (const job of [...interviewingJobs, ...offerJobs]) {
      expect(screen.getByText(job.company)).toBeInTheDocument();
    }
  });

  it("hides jobs that have a rejection populated", () => {
    renderBoard();

    const rejected = INITIAL_JOBS.filter((j) => j.rejection);
    expect(rejected.length).toBeGreaterThan(0);
    for (const job of rejected) {
      expect(screen.queryByText(job.company)).not.toBeInTheDocument();
    }
  });

  it("opens the JobDialog in create mode when the Add Job button is clicked", async () => {
    const user = userEvent.setup();
    renderBoard();

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /add job/i }));

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/create job/i)).toBeInTheDocument();
  });

  it("renders the Interviewing empty-state message when no Interviewing jobs exist", async () => {
    vi.resetModules();
    vi.doMock("@/pages/Board/mockData", () => ({
      INITIAL_JOBS: INITIAL_JOBS.filter((j) => j.status !== "interviewing"),
    }));
    const { Board: BoardWithEmptyInterviewing } = await import("@/pages/Board");

    render(
      <TooltipProvider>
        <BoardWithEmptyInterviewing />
      </TooltipProvider>,
    );

    expect(
      screen.getByText("No interviews in progress"),
    ).toBeInTheDocument();

    vi.doUnmock("@/pages/Board/mockData");
  });

  it("does not render any add column / rename / delete column UI", () => {
    renderBoard();

    expect(
      screen.queryByRole("button", { name: /add column/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /rename column/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /delete column/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /more options/i }),
    ).not.toBeInTheDocument();
  });
});
