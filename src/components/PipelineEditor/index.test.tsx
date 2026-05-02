import {
  describe,
  expect,
  it,
  vi,
  beforeAll,
  beforeEach,
  afterEach,
} from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "@/i18n";
import { PipelineEditor } from "@/components/PipelineEditor";
import type { PipelineStage } from "@/pages/Board/types";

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

const makeStage = (overrides: Partial<PipelineStage> = {}): PipelineStage => ({
  id: "s1",
  name: "Recruiter call",
  ...overrides,
});

type ChangeArg = {
  pipeline: PipelineStage[];
  currentStageId: string | null;
};

describe("PipelineEditor", () => {
  describe("empty state", () => {
    it("renders the empty title and an Add stage CTA when the pipeline is empty", () => {
      render(
        <PipelineEditor
          pipeline={[]}
          currentStageId={null}
          onChange={vi.fn()}
        />,
      );

      expect(screen.getByText(/no stages yet/i)).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /^add stage$/i }),
      ).toBeInTheDocument();
    });

    it("opens an inline input when Add stage is clicked from the empty state", async () => {
      const user = userEvent.setup();
      render(
        <PipelineEditor
          pipeline={[]}
          currentStageId={null}
          onChange={vi.fn()}
        />,
      );

      await user.click(screen.getByRole("button", { name: /^add stage$/i }));
      expect(
        (await screen.findAllByPlaceholderText("New stage name")).length,
      ).toBeGreaterThan(0);
    });
  });

  describe("state derivation", () => {
    it("renders the In progress badge for the current stage in the desktop detail panel", () => {
      const pipeline: PipelineStage[] = [
        makeStage({
          id: "a",
          name: "Recruiter call",
          completedAt: "2026-03-01T12:00:00.000Z",
        }),
        makeStage({ id: "b", name: "Tech screen" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="b"
          onChange={vi.fn()}
        />,
      );

      expect(screen.getAllByText(/in progress/i).length).toBeGreaterThan(0);
      expect(screen.getAllByText("CURRENT").length).toBeGreaterThan(0);
    });

    it("renders the Completed badge once a passed stage is selected", async () => {
      const user = userEvent.setup();
      const pipeline: PipelineStage[] = [
        makeStage({
          id: "a",
          name: "Recruiter call",
          completedAt: "2026-03-01T12:00:00.000Z",
        }),
        makeStage({ id: "b", name: "Tech screen" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="b"
          onChange={vi.fn()}
        />,
      );

      const stageButtons = screen.getAllByText("Recruiter call");
      await user.click(stageButtons[0]);

      expect(screen.getAllByText(/completed/i).length).toBeGreaterThan(0);
    });

    it("renders the Upcoming badge once a future stage is selected", async () => {
      const user = userEvent.setup();
      const pipeline: PipelineStage[] = [
        makeStage({ id: "a", name: "Tech screen" }),
        makeStage({ id: "b", name: "Onsite" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="a"
          onChange={vi.fn()}
        />,
      );

      const onsite = screen.getAllByText("Onsite");
      await user.click(onsite[0]);

      expect(screen.getAllByText(/^upcoming$/i).length).toBeGreaterThan(0);
    });

    it("numbers stages 1, 2, 3 in the rendered order", () => {
      const pipeline: PipelineStage[] = [
        makeStage({
          id: "a",
          name: "Recruiter call",
          completedAt: "2026-03-01T00:00:00.000Z",
        }),
        makeStage({ id: "b", name: "Tech screen" }),
        makeStage({ id: "c", name: "Onsite" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="b"
          onChange={vi.fn()}
        />,
      );

      expect(screen.getAllByText("Stage 1").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Stage 3").length).toBeGreaterThan(0);
    });
  });

  describe("mark complete", () => {
    it("advances currentStageId to the next stage and stamps completedAt on the marked stage", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const pipeline: PipelineStage[] = [
        makeStage({ id: "a", name: "Tech screen" }),
        makeStage({ id: "b", name: "Onsite" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="a"
          onChange={onChange}
        />,
      );

      const markButtons = screen.getAllByRole("button", {
        name: /^mark complete$/i,
      });
      await user.click(markButtons[0]);

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as ChangeArg;
      expect(arg.currentStageId).toBe("b");
      const completed = arg.pipeline.find((s) => s.id === "a");
      expect(completed?.completedAt).toEqual(expect.any(String));
    });

    it("sets currentStageId to null when the last remaining stage is marked complete", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const pipeline: PipelineStage[] = [
        makeStage({
          id: "a",
          name: "Done already",
          completedAt: "2026-03-01T00:00:00.000Z",
        }),
        makeStage({ id: "b", name: "Final" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="b"
          onChange={onChange}
        />,
      );

      const markButtons = screen.getAllByRole("button", {
        name: /^mark complete$/i,
      });
      await user.click(markButtons[0]);

      const arg = onChange.mock.calls[0][0] as ChangeArg;
      expect(arg.currentStageId).toBeNull();
    });
  });

  describe("add stage", () => {
    it("appends a new stage with the trimmed name when Enter is pressed", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const pipeline: PipelineStage[] = [
        makeStage({ id: "a", name: "Tech screen" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="a"
          onChange={onChange}
        />,
      );

      const addButtons = screen.getAllByRole("button", {
        name: /^add stage$/i,
      });
      await user.click(addButtons[0]);
      const inputs = await screen.findAllByPlaceholderText("New stage name");
      const input = inputs[0];
      await user.type(input, "  Final round  {Enter}");

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as ChangeArg;
      expect(arg.pipeline).toHaveLength(2);
      expect(arg.pipeline[1].name).toBe("Final round");
      expect(arg.pipeline[1].id).toEqual(expect.any(String));
    });

    it("makes the newly added stage current when adding to an empty pipeline", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <PipelineEditor
          pipeline={[]}
          currentStageId={null}
          onChange={onChange}
        />,
      );

      await user.click(screen.getByRole("button", { name: /^add stage$/i }));
      const inputs = await screen.findAllByPlaceholderText("New stage name");
      const input = inputs[0];
      await user.type(input, "Recruiter call{Enter}");

      const arg = onChange.mock.calls[0][0] as ChangeArg;
      expect(arg.pipeline).toHaveLength(1);
      expect(arg.currentStageId).toBe(arg.pipeline[0].id);
    });
  });

  describe("rename stage", () => {
    it("commits the new name when Enter is pressed in the detail panel input", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const pipeline: PipelineStage[] = [
        makeStage({ id: "a", name: "Tech screen" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="a"
          onChange={onChange}
        />,
      );

      const renameButtons = screen.getAllByRole("button", {
        name: /^rename stage$/i,
      });
      await user.click(renameButtons[0]);
      const inputs = await screen.findAllByLabelText(/^rename stage$/i);
      const input = inputs.find(
        (el) => el.tagName === "INPUT",
      ) as HTMLInputElement;
      await user.clear(input);
      await user.type(input, "Technical interview{Enter}");

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as ChangeArg;
      const renamed = arg.pipeline.find((s) => s.id === "a");
      expect(renamed?.name).toBe("Technical interview");
    });
  });

  describe("delete stage", () => {
    it("opens a confirmation modal with the stage name and removes the stage when confirmed", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const pipeline: PipelineStage[] = [
        makeStage({ id: "a", name: "Keep me" }),
        makeStage({ id: "b", name: "Delete me" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="a"
          onChange={onChange}
        />,
      );

      const deleteButtons = screen.getAllByRole("button", {
        name: /^delete stage$/i,
      });
      await user.click(deleteButtons[0]);

      expect(
        await screen.findByText(/delete stage "keep me"\?/i),
      ).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: /^delete$/i }));

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as ChangeArg;
      expect(arg.pipeline.find((s) => s.id === "a")).toBeUndefined();
      expect(arg.pipeline.find((s) => s.id === "b")).toBeDefined();
    });

    it("does not call onChange when delete is cancelled", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const pipeline: PipelineStage[] = [makeStage({ id: "a", name: "Keep" })];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="a"
          onChange={onChange}
        />,
      );

      const deleteButtons = screen.getAllByRole("button", {
        name: /^delete stage$/i,
      });
      await user.click(deleteButtons[0]);
      expect(
        await screen.findByText(/delete stage "keep"\?/i),
      ).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: /^cancel$/i }));

      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe("notes field", () => {
    it("calls onChange with the new notes value when the textarea is blurred", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const pipeline: PipelineStage[] = [
        makeStage({ id: "a", name: "Onsite" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="a"
          onChange={onChange}
        />,
      );

      const textareas = screen.getAllByPlaceholderText(
        /what happened in this stage/i,
      );
      const textarea = textareas[0] as HTMLTextAreaElement;
      await user.click(textarea);
      await user.type(textarea, "Did well on systems thinking.");
      textarea.blur();

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as ChangeArg;
      const stage = arg.pipeline.find((s) => s.id === "a");
      expect(stage?.notes).toBe("Did well on systems thinking.");
    });

    it("does not call onChange on blur when notes are unchanged", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const pipeline: PipelineStage[] = [
        makeStage({
          id: "a",
          name: "Onsite",
          notes: "Initial notes",
        }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="a"
          onChange={onChange}
        />,
      );

      const textareas = screen.getAllByPlaceholderText(
        /what happened in this stage/i,
      );
      const textarea = textareas[0] as HTMLTextAreaElement;
      await user.click(textarea);
      textarea.blur();

      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe("edit completion date", () => {
    it("renders the Edit date trigger when a passed stage is selected", () => {
      const pipeline: PipelineStage[] = [
        makeStage({
          id: "a",
          name: "Tech screen",
          completedAt: "2026-03-15T12:00:00.000Z",
        }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId={null}
          onChange={vi.fn()}
        />,
      );

      expect(
        screen.getAllByRole("button", { name: /^edit date$/i }).length,
      ).toBeGreaterThan(0);
    });
  });

  describe("responsive subtrees", () => {
    it("renders both desktop and mobile subtrees with the same stage names", () => {
      const pipeline: PipelineStage[] = [
        makeStage({ id: "a", name: "Onsite" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="a"
          onChange={vi.fn()}
        />,
      );

      // Stage name appears in mobile timeline + desktop stepper +
      // desktop detail panel.
      expect(screen.getAllByText("Onsite").length).toBeGreaterThanOrEqual(2);
    });

    it("toggles the mobile accordion expansion via aria-expanded", async () => {
      const user = userEvent.setup();
      const pipeline: PipelineStage[] = [
        makeStage({ id: "a", name: "First" }),
        makeStage({ id: "b", name: "Second" }),
      ];
      const { container } = render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="a"
          onChange={vi.fn()}
        />,
      );

      const mobileSubtree = container.querySelector(
        ".md\\:hidden",
      ) as HTMLElement;
      expect(mobileSubtree).not.toBeNull();

      const expandable = within(mobileSubtree).getAllByRole("button", {
        expanded: true,
      });
      // The "First" row (current) is expanded by default.
      expect(expandable.length).toBeGreaterThan(0);

      // Click the Second row to expand it.
      const secondRowButtons = within(mobileSubtree).getAllByText("Second");
      await user.click(secondRowButtons[0]);

      const nowExpanded = within(mobileSubtree)
        .getAllByRole("button", { expanded: true })
        .map((b) => b.textContent ?? "");
      expect(
        nowExpanded.some((text) => text.toLowerCase().includes("second")),
      ).toBe(true);
    });
  });
});
