import { describe, expect, it, vi, beforeAll, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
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
  describe("render and state derivation", () => {
    it("renders a completed stage with its name and the formatted completion date", () => {
      const stage = makeStage({
        id: "s1",
        name: "Phone screen",
        completedAt: "2026-03-15T12:00:00.000Z",
      });
      render(
        <PipelineEditor
          pipeline={[stage]}
          currentStageId={null}
          onChange={vi.fn()}
        />,
      );

      expect(screen.getByText("Phone screen")).toBeInTheDocument();
      expect(screen.getByText("Mar 15, 2026")).toBeInTheDocument();
    });

    it("renders a current stage with its name and a Mark complete button", () => {
      const stage = makeStage({ id: "s1", name: "Onsite" });
      render(
        <PipelineEditor
          pipeline={[stage]}
          currentStageId="s1"
          onChange={vi.fn()}
        />,
      );

      expect(screen.getByText("Onsite")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /^mark complete$/i }),
      ).toBeInTheDocument();
    });

    it("renders a future stage's name without Mark complete or a completion date", () => {
      const stage = makeStage({ id: "s1", name: "Final round" });
      render(
        <PipelineEditor
          pipeline={[stage]}
          currentStageId={null}
          onChange={vi.fn()}
        />,
      );

      expect(screen.getByText("Final round")).toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: /^mark complete$/i }),
      ).not.toBeInTheDocument();
    });

    it("renders the empty state when the pipeline is empty and shows the Add form", () => {
      render(
        <PipelineEditor
          pipeline={[]}
          currentStageId={null}
          onChange={vi.fn()}
        />,
      );

      expect(screen.getByText(/no stages yet/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText("New stage name")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /^add stage$/i }),
      ).toBeInTheDocument();
    });

    it("numbers stages in render order with Stage 1, Stage 2, Stage 3 labels", () => {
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

      expect(screen.getByText("Stage 1")).toBeInTheDocument();
      expect(screen.getByText("Stage 2")).toBeInTheDocument();
      expect(screen.getByText("Stage 3")).toBeInTheDocument();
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

      await user.click(screen.getByRole("button", { name: /^mark complete$/i }));

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as ChangeArg;
      expect(arg.currentStageId).toBe("b");
      const completed = arg.pipeline.find((s) => s.id === "a");
      expect(completed?.completedAt).toEqual(expect.any(String));
      expect(completed?.completedAt?.length).toBeGreaterThan(0);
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

      await user.click(screen.getByRole("button", { name: /^mark complete$/i }));

      const arg = onChange.mock.calls[0][0] as ChangeArg;
      expect(arg.currentStageId).toBeNull();
    });
  });

  describe("add stage", () => {
    it("appends a new stage with the trimmed name and a non-empty id when Enter is pressed", async () => {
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

      const input = screen.getByPlaceholderText(
        "New stage name",
      ) as HTMLInputElement;
      await user.type(input, "  Final round  {Enter}");

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as ChangeArg;
      expect(arg.pipeline).toHaveLength(2);
      expect(arg.pipeline[1].name).toBe("Final round");
      expect(arg.pipeline[1].id).toEqual(expect.any(String));
      expect(arg.pipeline[1].id.length).toBeGreaterThan(0);
      expect(input.value).toBe("");
    });

    it("makes the newly added stage current when adding to an empty pipeline with no current stage", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <PipelineEditor
          pipeline={[]}
          currentStageId={null}
          onChange={onChange}
        />,
      );

      await user.type(
        screen.getByPlaceholderText("New stage name"),
        "Recruiter call{Enter}",
      );

      const arg = onChange.mock.calls[0][0] as ChangeArg;
      expect(arg.pipeline).toHaveLength(1);
      expect(arg.currentStageId).toBe(arg.pipeline[0].id);
    });

    it("does not call onChange when the input is empty or whitespace-only", async () => {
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
      await user.type(
        screen.getByPlaceholderText("New stage name"),
        "   {Enter}",
      );

      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe("rename future stage", () => {
    it("commits the new name on Enter", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const pipeline: PipelineStage[] = [
        makeStage({ id: "a", name: "Tech screen" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId={null}
          onChange={onChange}
        />,
      );

      await user.click(screen.getByRole("button", { name: /^rename stage$/i }));
      const input = (await screen.findByLabelText(
        /^rename stage$/i,
      )) as HTMLInputElement;
      expect(input.value).toBe("Tech screen");
      await user.clear(input);
      await user.type(input, "Technical interview{Enter}");

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as ChangeArg;
      expect(arg.pipeline[0].name).toBe("Technical interview");
    });

    it("does not call onChange when Escape cancels the rename", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const pipeline: PipelineStage[] = [
        makeStage({ id: "a", name: "Tech screen" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId={null}
          onChange={onChange}
        />,
      );

      await user.click(screen.getByRole("button", { name: /^rename stage$/i }));
      const input = (await screen.findByLabelText(
        /^rename stage$/i,
      )) as HTMLInputElement;
      await user.clear(input);
      await user.type(input, "Renamed{Escape}");

      expect(onChange).not.toHaveBeenCalled();
    });

    it("commits the rename when the input is blurred", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const pipeline: PipelineStage[] = [
        makeStage({ id: "a", name: "Tech screen" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId={null}
          onChange={onChange}
        />,
      );

      await user.click(screen.getByRole("button", { name: /^rename stage$/i }));
      const input = (await screen.findByLabelText(
        /^rename stage$/i,
      )) as HTMLInputElement;
      await user.clear(input);
      await user.type(input, "Renamed via blur");
      input.blur();

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as ChangeArg;
      expect(arg.pipeline[0].name).toBe("Renamed via blur");
    });
  });

  describe("delete future stage", () => {
    it("opens a confirmation modal and removes the stage when confirmed", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const pipeline: PipelineStage[] = [
        makeStage({ id: "a", name: "Keep me" }),
        makeStage({ id: "b", name: "Delete me" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId={null}
          onChange={onChange}
        />,
      );

      const deleteButtons = screen.getAllByRole("button", {
        name: /^delete stage$/i,
      });
      // Second future stage = "Delete me".
      await user.click(deleteButtons[1]);

      expect(
        await screen.findByText(/delete this stage\?/i),
      ).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: /^delete$/i }));

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as ChangeArg;
      expect(arg.pipeline).toHaveLength(1);
      expect(arg.pipeline[0].id).toBe("a");
    });

    it("does not call onChange when the delete confirmation is cancelled", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const pipeline: PipelineStage[] = [
        makeStage({ id: "a", name: "Keep me" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId={null}
          onChange={onChange}
        />,
      );

      await user.click(screen.getByRole("button", { name: /^delete stage$/i }));
      expect(
        await screen.findByText(/delete this stage\?/i),
      ).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: /^cancel$/i }));

      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe("edit completion date", () => {
    it("renders the HistoryDateEditor trigger for completed stages", () => {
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
        screen.getByRole("button", { name: /^edit date$/i }),
      ).toBeInTheDocument();
    });
  });
});
