import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
  onJobClick?: (job: Job) => void;
  searchEnabled?: boolean;
  searchValue?: string;
  onSearchChange?: (next: string) => void;
  footer?: ReactNode;
}) {
  const {
    status = "applied",
    labelKey = "board:status.applied",
    jobs = [],
    emptyMessage = "No applications yet",
    onJobClick = vi.fn(),
    searchEnabled,
    searchValue,
    onSearchChange,
    footer,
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
            onJobClick={onJobClick}
            searchEnabled={searchEnabled}
            searchValue={searchValue}
            onSearchChange={onSearchChange}
            footer={footer}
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

  it("matches the standard basis at md and only narrows on lg so the applied column is equal-width on tablet", () => {
    const { container } = renderColumn({ status: "applied" });

    const outer = container.firstChild as HTMLElement;
    expect(outer.className).toContain("flex-1");
    expect(outer.className).toContain("min-w-(--board-col-width)");
    expect(outer.className).toContain("md:basis-(--board-col-width)");
    expect(outer.className).toContain("md:min-w-0");
    expect(outer.className).toContain("lg:basis-(--board-col-width-applied)");
  });

  it("uses the standard column basis on desktop for non-applied columns", () => {
    const { container } = renderColumn({ status: "interviewing" });

    const outer = container.firstChild as HTMLElement;
    expect(outer.className).toContain("flex-1");
    expect(outer.className).toContain("min-w-(--board-col-width)");
    expect(outer.className).toContain("md:basis-(--board-col-width)");
    expect(outer.className).not.toContain("md:basis-(--board-col-width-applied)");
    expect(outer.className).toContain("md:min-w-0");
  });

  it("renders the header as a label (not an input) when searchEnabled is false", () => {
    renderColumn({ searchEnabled: false });

    expect(screen.getByText("Applied")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("renders a clickable label that reveals the search input when searchEnabled and value is empty", async () => {
    const user = userEvent.setup();
    const onSearchChange = vi.fn();
    renderColumn({
      searchEnabled: true,
      searchValue: "",
      onSearchChange,
    });

    const labelButton = screen.getByRole("button", { name: /applied/i });
    expect(labelButton).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();

    await user.click(labelButton);

    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  it("calls onSearchChange when the user types in the search input", async () => {
    const user = userEvent.setup();
    const onSearchChange = vi.fn();
    renderColumn({
      searchEnabled: true,
      searchValue: "",
      onSearchChange,
    });

    await user.click(screen.getByRole("button", { name: /applied/i }));
    const input = screen.getByRole("textbox");
    await user.type(input, "L");

    expect(onSearchChange).toHaveBeenCalledWith("L");
  });

  it("clears the value and collapses to the label when the clear button is clicked", async () => {
    const user = userEvent.setup();
    const onSearchChange = vi.fn();
    const { rerender } = renderColumn({
      searchEnabled: true,
      searchValue: "Linear",
      onSearchChange,
    });

    const clearBtn = screen.getByRole("button", { name: /clear search/i });
    await user.click(clearBtn);

    expect(onSearchChange).toHaveBeenCalledWith("");

    rerender(
      <TooltipProvider>
        <DndContext>
          <SortableContext items={[]}>
            <BoardColumn
              status="applied"
              labelKey="board:status.applied"
              jobs={[]}
              emptyMessage="No applications yet"
              searchEnabled
              searchValue=""
              onSearchChange={onSearchChange}
            />
          </SortableContext>
        </DndContext>
      </TooltipProvider>,
    );

    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /applied/i })).toBeInTheDocument();
  });

  it("collapses back to the label on blur when the input is empty", async () => {
    const user = userEvent.setup();
    const onSearchChange = vi.fn();
    renderColumn({
      searchEnabled: true,
      searchValue: "",
      onSearchChange,
    });

    await user.click(screen.getByRole("button", { name: /applied/i }));
    expect(screen.getByRole("textbox")).toBeInTheDocument();

    await user.tab();

    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /applied/i })).toBeInTheDocument();
  });

  it("keeps the input visible on blur when the value is non-empty", async () => {
    const user = userEvent.setup();
    const onSearchChange = vi.fn();
    renderColumn({
      searchEnabled: true,
      searchValue: "Linear",
      onSearchChange,
    });

    const input = screen.getByRole("textbox");
    await user.click(input);
    await user.tab();

    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  it("clears the value and exits search mode when Escape is pressed", async () => {
    const user = userEvent.setup();
    const onSearchChange = vi.fn();
    renderColumn({
      searchEnabled: true,
      searchValue: "Linear",
      onSearchChange,
    });

    const input = screen.getByRole("textbox");
    await user.click(input);
    await user.keyboard("{Escape}");

    expect(onSearchChange).toHaveBeenCalledWith("");
  });

  it("renders the footer below the cards when provided", () => {
    renderColumn({
      footer: <span>5 older applications hidden</span>,
    });

    expect(
      screen.getByText("5 older applications hidden"),
    ).toBeInTheDocument();
  });
});
