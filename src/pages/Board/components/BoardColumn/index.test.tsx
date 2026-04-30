import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DndContext } from "@dnd-kit/core";
import { SortableContext } from "@dnd-kit/sortable";
import i18n from "@/i18n";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BoardColumn } from "@/pages/Board/components/BoardColumn";
import type { Column, Job } from "@/pages/Board/types";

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

const makeColumn = (overrides: Partial<Column> = {}): Column => ({
  id: "col-1",
  label: "Phone Screen",
  locked: false,
  ...overrides,
});

const makeJob = (overrides: Partial<Job> = {}): Job => ({
  id: "job-1",
  company: "Acme",
  title: "Frontend Engineer",
  description: "",
  requiredSkills: [],
  niceToHaveSkills: [],
  columnId: "col-1",
  createdAt: "2026-04-01T00:00:00.000Z",
  updatedAt: "2026-04-01T00:00:00.000Z",
  stageHistory: [{ stage: "Applied", date: "2026-04-01T00:00:00.000Z" }],
  fromJobMatch: false,
  ...overrides,
});

function renderColumn(props: {
  column: Column;
  jobs?: Job[];
  onRename?: (id: string, label: string) => void;
  onDelete?: (id: string) => void;
}) {
  const {
    column,
    jobs = [],
    onRename = vi.fn(),
    onDelete = vi.fn(),
  } = props;
  return render(
    <TooltipProvider>
      <DndContext>
        <SortableContext items={[column.id]}>
          <BoardColumn
            column={column}
            jobs={jobs}
            onRename={onRename}
            onDelete={onDelete}
          />
        </SortableContext>
      </DndContext>
    </TooltipProvider>,
  );
}

describe("BoardColumn", () => {
  describe("locked columns", () => {
    it("does not render a delete button", () => {
      renderColumn({ column: makeColumn({ locked: true, label: "Applied" }) });

      expect(
        screen.queryByRole("button", { name: /delete column/i }),
      ).not.toBeInTheDocument();
    });

    it("does not render a rename pencil button", () => {
      renderColumn({ column: makeColumn({ locked: true, label: "Applied" }) });

      expect(
        screen.queryByRole("button", { name: /rename column/i }),
      ).not.toBeInTheDocument();
    });

  });

  describe("moveable columns - rename", () => {
    it("clicking the rename pencil shows an input that is auto-focused", () => {
      renderColumn({ column: makeColumn() });

      const pencilBtn = screen.getByRole("button", { name: /rename column/i });
      fireEvent.click(pencilBtn);

      const input = screen.getByDisplayValue("Phone Screen");
      expect(input).toBeInTheDocument();
      expect(input).toHaveFocus();
    });

    it("enters edit mode via the pencil button and commits via onRename on Enter", async () => {
      const user = userEvent.setup();
      const onRename = vi.fn();
      renderColumn({ column: makeColumn(), onRename });

      const pencilBtn = screen.getByRole("button", { name: /rename column/i });
      fireEvent.click(pencilBtn);

      const input = screen.getByDisplayValue("Phone Screen");
      expect(input).toBeInTheDocument();

      fireEvent.change(input, { target: { value: "Tech Interview" } });
      await user.keyboard("{Enter}");

      expect(onRename).toHaveBeenCalledTimes(1);
      expect(onRename).toHaveBeenCalledWith("col-1", "Tech Interview");
    });

    it("cancels rename on Escape and does not call onRename", async () => {
      const user = userEvent.setup();
      const onRename = vi.fn();
      renderColumn({ column: makeColumn(), onRename });

      const pencilBtn = screen.getByRole("button", { name: /rename column/i });
      fireEvent.click(pencilBtn);
      const input = screen.getByDisplayValue("Phone Screen");
      fireEvent.change(input, { target: { value: "Something Else" } });
      await user.keyboard("{Escape}");

      expect(onRename).not.toHaveBeenCalled();
      expect(screen.getByText("Phone Screen")).toBeInTheDocument();
    });

    it("reverts to the original label on blur with an empty string", () => {
      const onRename = vi.fn();
      renderColumn({ column: makeColumn(), onRename });

      const pencilBtn = screen.getByRole("button", { name: /rename column/i });
      fireEvent.click(pencilBtn);
      const input = screen.getByDisplayValue("Phone Screen");
      fireEvent.change(input, { target: { value: "" } });
      fireEvent.blur(input);

      expect(onRename).not.toHaveBeenCalled();
      expect(screen.getByText("Phone Screen")).toBeInTheDocument();
    });

    it("commits via onRename on blur with a valid trimmed string", () => {
      const onRename = vi.fn();
      renderColumn({ column: makeColumn(), onRename });

      const pencilBtn = screen.getByRole("button", { name: /rename column/i });
      fireEvent.click(pencilBtn);
      const input = screen.getByDisplayValue("Phone Screen");
      fireEvent.change(input, { target: { value: "  Final Round  " } });
      fireEvent.blur(input);

      expect(onRename).toHaveBeenCalledTimes(1);
      expect(onRename).toHaveBeenCalledWith("col-1", "Final Round");
    });

    it("reverts the draft on Escape and does not call any callback", async () => {
      const user = userEvent.setup();
      const onRename = vi.fn();
      renderColumn({ column: makeColumn(), onRename });

      const pencilBtn = screen.getByRole("button", { name: /rename column/i });
      fireEvent.click(pencilBtn);
      const input = screen.getByDisplayValue("Phone Screen");
      fireEvent.change(input, { target: { value: "Throwaway" } });
      await user.keyboard("{Escape}");

      expect(onRename).not.toHaveBeenCalled();
      expect(screen.getByText("Phone Screen")).toBeInTheDocument();
    });

    it("reverts to the original label when Enter is pressed on an empty input", async () => {
      const user = userEvent.setup();
      const onRename = vi.fn();
      renderColumn({ column: makeColumn(), onRename });

      const pencilBtn = screen.getByRole("button", { name: /rename column/i });
      fireEvent.click(pencilBtn);
      const input = screen.getByDisplayValue("Phone Screen");
      fireEvent.change(input, { target: { value: "" } });
      await user.keyboard("{Enter}");

      expect(onRename).not.toHaveBeenCalled();
      expect(screen.getByText("Phone Screen")).toBeInTheDocument();
    });
  });

  describe("moveable columns - delete", () => {
    it("opens the confirm dialog on trash click for an empty column and calls onDelete on confirm", { retry: 2 }, async () => {
      const user = userEvent.setup();
      const onDelete = vi.fn();
      renderColumn({ column: makeColumn(), jobs: [], onDelete });

      fireEvent.click(
        screen.getByRole("button", { name: /delete column/i, hidden: true }),
      );

      const dialog = await screen.findByRole("dialog");
      expect(
        within(dialog).getByText(/Delete "Phone Screen"\?/i),
      ).toBeInTheDocument();

      await user.click(within(dialog).getByRole("button", { name: /^delete$/i }));

      expect(onDelete).toHaveBeenCalledTimes(1);
      expect(onDelete).toHaveBeenCalledWith("col-1");
    });

    it("opens the block dialog and does not call onDelete when the column has jobs", { retry: 2 }, async () => {
      const onDelete = vi.fn();
      renderColumn({
        column: makeColumn(),
        jobs: [makeJob()],
        onDelete,
      });

      fireEvent.click(
        screen.getByRole("button", { name: /delete column/i, hidden: true }),
      );

      const dialog = await screen.findByRole("dialog");
      expect(
        within(dialog).getByText(/cannot delete column/i),
      ).toBeInTheDocument();
      expect(
        within(dialog).queryByRole("button", { name: /^delete$/i }),
      ).not.toBeInTheDocument();
      expect(onDelete).not.toHaveBeenCalled();
    });
  });

  describe("count badge", () => {
    it("shows 0 when there are no jobs", () => {
      renderColumn({ column: makeColumn(), jobs: [] });

      expect(screen.getByText("0")).toBeInTheDocument();
    });

    it("reflects jobs.length", () => {
      renderColumn({
        column: makeColumn(),
        jobs: [
          makeJob({ id: "j-1" }),
          makeJob({ id: "j-2" }),
          makeJob({ id: "j-3" }),
        ],
      });

      expect(screen.getByText("3")).toBeInTheDocument();
    });
  });

  describe("empty state", () => {
    it("renders 'No applications yet' when jobs is empty", () => {
      renderColumn({ column: makeColumn(), jobs: [] });

      expect(screen.getByText(/no applications yet/i)).toBeInTheDocument();
    });

    it("does not render the empty state when jobs has at least one item", () => {
      renderColumn({
        column: makeColumn(),
        jobs: [makeJob()],
      });

      expect(
        screen.queryByText(/no applications yet/i),
      ).not.toBeInTheDocument();
    });
  });

  describe("mobile dropdown menu", () => {
    it("renders a more-options trigger for non-locked columns", () => {
      renderColumn({ column: makeColumn() });

      expect(
        screen.getByRole("button", { name: /more options/i }),
      ).toBeInTheDocument();
    });

    it("does not render a more-options trigger for locked columns", () => {
      renderColumn({ column: makeColumn({ locked: true, label: "Applied" }) });

      expect(
        screen.queryByRole("button", { name: /more options/i }),
      ).not.toBeInTheDocument();
    });

    it("opens the menu with Rename and Delete items when clicked", { retry: 2 }, async () => {
      const user = userEvent.setup();
      renderColumn({ column: makeColumn() });

      await user.click(screen.getByRole("button", { name: /more options/i }));

      expect(
        await screen.findByRole("menuitem", { name: /rename/i }),
      ).toBeInTheDocument();
      expect(
        await screen.findByRole("menuitem", { name: /delete/i }),
      ).toBeInTheDocument();
    });

    it("entering rename via the menu shows a focused input", { retry: 2 }, async () => {
      const user = userEvent.setup();
      renderColumn({ column: makeColumn() });

      await user.click(screen.getByRole("button", { name: /more options/i }));
      const renameItem = await screen.findByRole("menuitem", { name: /rename/i });
      fireEvent.click(renameItem);

      const input = await screen.findByDisplayValue("Phone Screen");
      expect(input).toBeInTheDocument();
      expect(input).toHaveFocus();
    });

    it("clicking Delete via the menu opens the confirm dialog for an empty column", { retry: 2 }, async () => {
      const user = userEvent.setup();
      renderColumn({ column: makeColumn(), jobs: [] });

      await user.click(screen.getByRole("button", { name: /more options/i }));
      const deleteItem = await screen.findByRole("menuitem", { name: /delete/i });
      fireEvent.click(deleteItem);

      const dialog = await screen.findByRole("dialog");
      expect(
        within(dialog).getByText(/Delete "Phone Screen"\?/i),
      ).toBeInTheDocument();
    });
  });
});
