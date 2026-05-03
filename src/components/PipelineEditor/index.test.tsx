import {
  describe,
  expect,
  it,
  vi,
  beforeAll,
  beforeEach,
  afterEach,
} from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "@/i18n";
import {
  PipelineEditor,
  isValidStageOrder,
} from "@/components/PipelineEditor";
import {
  composeIsoFromLocal,
  extractLocalParts,
  getUserTimezone,
} from "@/lib/timezone";
import type { PipelineStage } from "@/pages/Board/types";

type MatchMediaFn = (query: string) => MediaQueryList;
const ORIGINAL_MATCH_MEDIA = window.matchMedia as MatchMediaFn | undefined;

function setMatchMedia(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) =>
      ({
        matches,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as unknown as MediaQueryList,
  });
}

function restoreMatchMedia() {
  if (ORIGINAL_MATCH_MEDIA) {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: ORIGINAL_MATCH_MEDIA,
    });
  } else {
    Reflect.deleteProperty(window, "matchMedia");
  }
}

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
    it("renders the CURRENT STAGE badge for the current stage in the desktop detail panel", () => {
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

      expect(screen.getAllByText("CURRENT STAGE").length).toBeGreaterThan(0);
      expect(screen.getAllByText("CURRENT").length).toBeGreaterThan(0);
    });

    it("renders the PASSED badge once a passed stage is selected", async () => {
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

      expect(screen.getAllByText("PASSED").length).toBeGreaterThan(0);
    });

    it("renders the UPCOMING badge once a future stage is selected", async () => {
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

      expect(screen.getAllByText("UPCOMING").length).toBeGreaterThan(0);
    });

    it("renders an ADD STAGE label below the + node in the stepper", () => {
      const pipeline: PipelineStage[] = [
        makeStage({ id: "a", name: "Tech screen" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="a"
          onChange={vi.fn()}
        />,
      );

      expect(screen.getAllByText(/^add stage$/i).length).toBeGreaterThan(0);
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
    it("swaps the stage name into an input when the pencil is clicked and commits on Enter", async () => {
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

      const editButtons = screen.getAllByRole("button", {
        name: /^edit stage name$/i,
      });
      await user.click(editButtons[0]);
      const inputs = await screen.findAllByLabelText(/^edit stage name$/i);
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
    it("requires a second click within the confirm window to delete the stage", async () => {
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
      expect(onChange).not.toHaveBeenCalled();

      const confirmButtons = screen.getAllByRole("button", {
        name: /^delete stage$/i,
      });
      await user.click(confirmButtons[0]);

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as ChangeArg;
      expect(arg.pipeline.find((s) => s.id === "a")).toBeUndefined();
      expect(arg.pipeline.find((s) => s.id === "b")).toBeDefined();
    });

    it("does not delete on a single click", async () => {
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

      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe("notes field", () => {
    it("renders an italic placeholder when notes are empty", () => {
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

      expect(
        screen.getAllByText(/add notes for this stage/i).length,
      ).toBeGreaterThan(0);
    });

    it("swaps to a textarea when the empty placeholder is clicked and saves on Save", async () => {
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

      const placeholders = screen.getAllByText(/add notes for this stage/i);
      await user.click(placeholders[0]);

      const textareas = await screen.findAllByPlaceholderText(
        /what happened in this stage/i,
      );
      const textarea = textareas[0] as HTMLTextAreaElement;
      await user.click(textarea);
      await user.type(textarea, "Did well on systems thinking.");

      const saveButtons = screen.getAllByRole("button", { name: /^save$/i });
      await user.click(saveButtons[0]);

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as ChangeArg;
      const stage = arg.pipeline.find((s) => s.id === "a");
      expect(stage?.notes).toBe("Did well on systems thinking.");
    });

    it("does not call onChange when notes editing is cancelled", async () => {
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

      const notesButtons = screen.getAllByText(/initial notes/i);
      await user.click(notesButtons[0]);

      const textareas = await screen.findAllByPlaceholderText(
        /what happened in this stage/i,
      );
      const textarea = textareas[0] as HTMLTextAreaElement;
      await user.type(textarea, " more text");

      // Press Escape to cancel
      await user.keyboard("{Escape}");

      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe("edit completion date", () => {
    it("renders the date picker trigger when a passed stage is selected", () => {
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
        screen.getAllByRole("button", { name: /open date picker/i }).length,
      ).toBeGreaterThan(0);
    });

    it("renders a clickable No date set trigger for a current stage with no startedAt", () => {
      const pipeline: PipelineStage[] = [
        makeStage({ id: "a", name: "Tech screen" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="a"
          onChange={vi.fn()}
        />,
      );

      expect(screen.getAllByText(/^no date set$/i).length).toBeGreaterThan(0);
      expect(
        screen.getAllByRole("button", { name: /open date picker/i }).length,
      ).toBeGreaterThan(0);
    });

    describe("date wiring per state (mobile/native input path)", () => {
      beforeEach(() => {
        setMatchMedia(false);
      });

      afterEach(() => {
        restoreMatchMedia();
      });

      it("setting a date on a CURRENT stage writes to startedAt and leaves completedAt and currentStageId untouched", () => {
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

        // The CURRENT-no-startedAt branch renders a single DatePicker (date-only
        // mobile input). Picking a date writes to startedAt as a noon-UTC sentinel.
        const dateInputs = document.querySelectorAll(
          'input[type="date"]',
        ) as NodeListOf<HTMLInputElement>;
        expect(dateInputs.length).toBeGreaterThan(0);
        fireEvent.change(dateInputs[0], { target: { value: "2026-04-30" } });

        expect(onChange).toHaveBeenCalled();
        const arg = onChange.mock.calls[0][0] as ChangeArg;
        const stage = arg.pipeline.find((s) => s.id === "a");
        expect(stage?.startedAt).toBe("2026-04-30T12:00:00.000Z");
        expect(stage?.completedAt).toBeUndefined();
        expect(arg.currentStageId).toBe("a");
      });

      it("setting a date on a PASSED stage writes to completedAt", () => {
        const onChange = vi.fn();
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
            onChange={onChange}
          />,
        );

        const dateInputs = document.querySelectorAll(
          'input[type="date"]',
        ) as NodeListOf<HTMLInputElement>;
        expect(dateInputs.length).toBeGreaterThan(0);
        fireEvent.change(dateInputs[0], { target: { value: "2026-04-01" } });

        expect(onChange).toHaveBeenCalled();
        const arg = onChange.mock.calls[0][0] as ChangeArg;
        const stage = arg.pipeline.find((s) => s.id === "a");
        expect(stage?.completedAt).toBe("2026-04-01T12:00:00.000Z");
      });
    });
  });

  describe("notes textarea counter", () => {
    it("disables the Save button when the draft exceeds 500 characters", async () => {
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

      const placeholders = screen.getAllByText(/add notes for this stage/i);
      await user.click(placeholders[0]);

      const textareas = await screen.findAllByPlaceholderText(
        /what happened in this stage/i,
      );
      const textarea = textareas[0] as HTMLTextAreaElement;
      // The Textarea component clamps via maxLength on the DOM, so user.type
      // would stop at 500. Force a longer value to verify the over-limit
      // disabled state behavior.
      fireEvent.change(textarea, { target: { value: "x".repeat(501) } });

      const saveButtons = screen.getAllByRole("button", { name: /^save$/i });
      expect(saveButtons[0]).toBeDisabled();
    });

    it("renders an X / 500 counter while editing notes", async () => {
      const user = userEvent.setup();
      const pipeline: PipelineStage[] = [
        makeStage({ id: "a", name: "Onsite", notes: "hello" }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="a"
          onChange={vi.fn()}
        />,
      );

      const notesButtons = screen.getAllByText(/^hello$/);
      await user.click(notesButtons[0]);

      expect(screen.getAllByText(/5\s*\/\s*500/).length).toBeGreaterThan(0);
    });
  });
});

describe("StageDateRow time display", () => {
  function pad2(n: number) {
    return n < 10 ? `0${n}` : `${n}`;
  }

  it("renders --:-- placeholder when CURRENT startedAt is the noon-UTC sentinel", () => {
    const pipeline: PipelineStage[] = [
      makeStage({
        id: "a",
        name: "Tech screen",
        startedAt: "2026-04-12T12:00:00.000Z",
      }),
    ];
    render(
      <PipelineEditor
        pipeline={pipeline}
        currentStageId="a"
        onChange={vi.fn()}
      />,
    );

    expect(screen.getAllByText(/^Started on$/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/^Apr 12, 2026$/).length).toBeGreaterThan(0);
    expect(screen.getAllByText("--:--").length).toBeGreaterThan(0);
    expect(
      screen.getAllByRole("button", { name: /open time picker/i }).length,
    ).toBeGreaterThan(0);
  });

  it("renders date and time as separate triggers when CURRENT startedAt has an explicit time", () => {
    const tz = getUserTimezone();
    const iso = composeIsoFromLocal("2026-04-12", 14, 30, tz);
    const pipeline: PipelineStage[] = [
      makeStage({
        id: "a",
        name: "Tech screen",
        startedAt: iso,
      }),
    ];
    render(
      <PipelineEditor
        pipeline={pipeline}
        currentStageId="a"
        onChange={vi.fn()}
      />,
    );

    const time = `${pad2(14)}:${pad2(30)}`;
    expect(screen.getAllByText("Apr 12, 2026").length).toBeGreaterThan(0);
    expect(screen.getAllByText(time).length).toBeGreaterThan(0);
    expect(
      screen.getAllByRole("button", { name: /open date picker/i }).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole("button", { name: /open time picker/i }).length,
    ).toBeGreaterThan(0);
    // No legacy "MMM d, yyyy at HH:mm" combined string anywhere.
    expect(screen.queryAllByText(/Apr 12, 2026 at \d{2}:\d{2}/)).toHaveLength(0);
  });

  it("renders only the date trigger and no time picker when CURRENT has no startedAt", () => {
    const pipeline: PipelineStage[] = [
      makeStage({ id: "a", name: "Tech screen" }),
    ];
    render(
      <PipelineEditor
        pipeline={pipeline}
        currentStageId="a"
        onChange={vi.fn()}
      />,
    );

    expect(screen.getAllByText(/^no date set$/i).length).toBeGreaterThan(0);
    expect(
      screen.queryByRole("button", { name: /open time picker/i }),
    ).toBeNull();
    expect(screen.queryByText("--:--")).toBeNull();
  });

  it('shows "Scheduled for" when CURRENT startedAt is in the future with explicit time', () => {
    const tz = getUserTimezone();
    const future = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);
    const ymd = `${future.getFullYear()}-${pad2(future.getMonth() + 1)}-${pad2(future.getDate())}`;
    const iso = composeIsoFromLocal(ymd, 9, 15, tz);
    const pipeline: PipelineStage[] = [
      makeStage({
        id: "a",
        name: "Tech screen",
        startedAt: iso,
      }),
    ];
    render(
      <PipelineEditor
        pipeline={pipeline}
        currentStageId="a"
        onChange={vi.fn()}
      />,
    );

    expect(screen.getAllByText(/^Scheduled for$/).length).toBeGreaterThan(0);
    expect(screen.queryAllByText(/^Started on$/)).toHaveLength(0);
  });

  it("renders date trigger only with no time picker on a PASSED stage", () => {
    const tz = getUserTimezone();
    const iso = composeIsoFromLocal("2026-03-15", 10, 45, tz);
    const pipeline: PipelineStage[] = [
      makeStage({
        id: "a",
        name: "Tech screen",
        completedAt: iso,
      }),
    ];
    render(
      <PipelineEditor
        pipeline={pipeline}
        currentStageId={null}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getAllByText(/^Completed on$/).length).toBeGreaterThan(0);
    expect(
      screen.queryByRole("button", { name: /open time picker/i }),
    ).toBeNull();
    expect(screen.queryAllByText(/at \d{2}:\d{2}/)).toHaveLength(0);
  });

  it("preserves the existing time when picking a new date from the date trigger", () => {
    setMatchMedia(false);
    try {
      const tz = getUserTimezone();
      const iso = composeIsoFromLocal("2026-04-12", 14, 30, tz);
      const onChange = vi.fn();
      const pipeline: PipelineStage[] = [
        makeStage({
          id: "a",
          name: "Tech screen",
          startedAt: iso,
        }),
      ];
      render(
        <PipelineEditor
          pipeline={pipeline}
          currentStageId="a"
          onChange={onChange}
        />,
      );

      // The date input is the first <input type="date"> rendered; the time
      // input is type="time" — they're separate triggers now.
      const dateInputs = document.querySelectorAll(
        'input[type="date"]',
      ) as NodeListOf<HTMLInputElement>;
      expect(dateInputs.length).toBeGreaterThan(0);
      fireEvent.change(dateInputs[0], { target: { value: "2026-05-20" } });

      expect(onChange).toHaveBeenCalled();
      const arg = onChange.mock.calls[0][0] as ChangeArg;
      const stage = arg.pipeline.find((s) => s.id === "a");
      expect(stage?.startedAt).toBeDefined();
      const parts = extractLocalParts(stage!.startedAt!, tz);
      expect(parts.ymd).toBe("2026-05-20");
      expect(parts.hour).toBe(14);
      expect(parts.minute).toBe(30);
    } finally {
      restoreMatchMedia();
    }
  });
});

describe("isValidStageOrder", () => {
  const passed = (id: string) =>
    makeStage({ id, name: id, completedAt: "2026-03-01T12:00:00.000Z" });
  const open = (id: string) => makeStage({ id, name: id });

  it("accepts the canonical PASSED → CURRENT → UPCOMING ordering", () => {
    expect(
      isValidStageOrder(
        [passed("a"), open("b"), open("c"), open("d")],
        "b",
      ),
    ).toBe(true);
  });

  it("accepts an all-PASSED pipeline with no current", () => {
    expect(isValidStageOrder([passed("a"), passed("b")], null)).toBe(true);
  });

  it("accepts a pipeline with no current and only upcoming stages", () => {
    expect(isValidStageOrder([open("a"), open("b")], null)).toBe(true);
  });

  it("accepts an empty pipeline", () => {
    expect(isValidStageOrder([], null)).toBe(true);
  });

  it("accepts reordering within the PASSED group", () => {
    expect(
      isValidStageOrder([passed("b"), passed("a"), open("c")], "c"),
    ).toBe(true);
  });

  it("rejects a PASSED stage placed after the CURRENT stage", () => {
    expect(
      isValidStageOrder([open("b"), passed("a"), open("c")], "b"),
    ).toBe(false);
  });

  it("rejects a PASSED stage placed after an UPCOMING stage", () => {
    expect(isValidStageOrder([open("a"), passed("b")], null)).toBe(false);
  });

  it("rejects the CURRENT stage placed after an UPCOMING stage", () => {
    expect(
      isValidStageOrder([passed("a"), open("c"), open("b")], "b"),
    ).toBe(false);
  });

  it("rejects an UPCOMING stage placed before the CURRENT stage", () => {
    expect(
      isValidStageOrder([passed("a"), open("c"), open("b"), open("d")], "b"),
    ).toBe(false);
  });

  it("rejects an UPCOMING stage placed before a PASSED stage", () => {
    expect(isValidStageOrder([open("c"), passed("a")], "b")).toBe(false);
  });
});
