import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { DndContext } from "@dnd-kit/core";
import { SortableContext } from "@dnd-kit/sortable";
import i18n from "@/i18n";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BoardColumn } from "@/pages/Board/components/BoardColumn";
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

function renderColumn(props: {
  status?: Job["status"];
  labelKey?: string;
  jobs?: Job[];
  emptyMessage?: string;
  expand?: boolean;
  onJobClick?: (job: Job) => void;
}) {
  const {
    status = "applied",
    labelKey = "board:status.applied",
    jobs = [],
    emptyMessage = "No applications yet",
    expand,
    onJobClick = vi.fn(),
  } = props;
  return render(
    <TooltipProvider>
      <DndContext>
        <SortableContext items={jobs.map((j) => j.id)}>
          <BoardColumn
            status={status}
            labelKey={labelKey}
            jobs={jobs}
            emptyMessage={emptyMessage}
            expand={expand}
            onJobClick={onJobClick}
          />
        </SortableContext>
      </DndContext>
    </TooltipProvider>,
  );
}

describe("BoardColumn", () => {
  it("renders the localized header label from labelKey", () => {
    renderColumn({ labelKey: "board:status.applied" });

    expect(screen.getByText("Applied")).toBeInTheDocument();
  });

  it("renders a job count badge equal to jobs.length", () => {
    renderColumn({
      jobs: [
        makeJob({ id: "j1", company: "Acme" }),
        makeJob({ id: "j2", company: "Globex" }),
        makeJob({ id: "j3", company: "Initech" }),
      ],
    });

    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("shows the emptyMessage text when there are no jobs", () => {
    renderColumn({ jobs: [], emptyMessage: "No interviews in progress" });

    expect(screen.getByText("No interviews in progress")).toBeInTheDocument();
  });

  it("renders one JobCard per job (asserted by company name)", () => {
    const { container } = renderColumn({
      jobs: [
        makeJob({ id: "j1", company: "Acme" }),
        makeJob({ id: "j2", company: "Globex" }),
      ],
    });

    const scope = within(container);
    expect(scope.getByText("Acme")).toBeInTheDocument();
    expect(scope.getByText("Globex")).toBeInTheDocument();
  });

  it("does not render the emptyMessage when jobs are present", () => {
    renderColumn({
      jobs: [makeJob({ company: "Acme" })],
      emptyMessage: "No applications yet",
    });

    expect(screen.queryByText("No applications yet")).not.toBeInTheDocument();
  });

  it("includes the min-width class by default (expand omitted)", () => {
    const { container } = renderColumn({});

    const outer = container.firstChild as HTMLElement;
    expect(outer.className).toContain("min-w-(--board-col-width)");
  });

  it("includes the min-width class when expand is false", () => {
    const { container } = renderColumn({ expand: false });

    const outer = container.firstChild as HTMLElement;
    expect(outer.className).toContain("min-w-(--board-col-width)");
  });

  it("drops the min-width class when expand is true so the column fills available space", () => {
    const { container } = renderColumn({ expand: true });

    const outer = container.firstChild as HTMLElement;
    expect(outer.className).not.toContain("min-w-(--board-col-width)");
  });
});
