import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import i18n from "@/i18n";
import { LevelUp } from "@/pages/LevelUp";

vi.mock("sonner", async () => {
  const actual = await vi.importActual<typeof import("sonner")>("sonner");
  const toast = Object.assign(vi.fn(() => "toast-id"), {
    success: vi.fn(),
    error: vi.fn(),
    dismiss: vi.fn(),
  });
  return {
    ...actual,
    toast,
  };
});

vi.mock("framer-motion", async () => {
  const actual =
    await vi.importActual<typeof import("framer-motion")>("framer-motion");
  return {
    ...actual,
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
  };
});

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

function getStatValue(label: string): string {
  const labelEl = screen.getByText(label);
  const card = labelEl.parentElement!;
  const valueEl = within(card).getByText(/^\d+$/);
  return valueEl.textContent ?? "";
}

describe("LevelUp", () => {
  it("renders the page title", () => {
    render(<LevelUp />);

    expect(
      screen.getByRole("heading", { name: /level up/i, level: 1 }),
    ).toBeInTheDocument();
  });

  it("renders all three categories", () => {
    render(<LevelUp />);

    expect(
      screen.getByRole("button", { name: /^algorithms\d*$/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^system design\d*$/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^behavioral\d*$/i }),
    ).toBeInTheDocument();
  });

  it("expands a collapsed category when its header is clicked", async () => {
    const user = userEvent.setup();
    render(<LevelUp />);

    expect(
      screen.queryByText(/disagreed with a senior engineer/i),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^behavioral\d*$/i }));

    expect(
      screen.getByText(/disagreed with a senior engineer/i),
    ).toBeInTheDocument();
  });

  it("flips aria-checked on a weak point's checkbox when clicked", async () => {
    const user = userEvent.setup();
    render(<LevelUp />);

    await user.click(screen.getByRole("button", { name: /^algorithms\d*$/i }));

    const checkbox = screen.getByRole("checkbox", {
      name: /mark "how would you find the longest substring without repeating characters\?" as mastered/i,
    });
    expect(checkbox).toHaveAttribute("aria-checked", "false");

    await user.click(checkbox);

    const toggled = screen.getByRole("checkbox", {
      name: /mark "how would you find the longest substring without repeating characters\?" as not mastered/i,
    });
    expect(toggled).toHaveAttribute("aria-checked", "true");
  });

  it("un-masters a previously mastered weak point on a second click", async () => {
    const user = userEvent.setup();
    render(<LevelUp />);

    await user.click(screen.getByRole("button", { name: /^algorithms\d*$/i }));

    const checkbox = screen.getByRole("checkbox", {
      name: /mark "explain how a binary search tree's in-order traversal produces a sorted sequence\." as not mastered/i,
    });
    expect(checkbox).toHaveAttribute("aria-checked", "true");

    await user.click(checkbox);

    const toggled = screen.getByRole("checkbox", {
      name: /mark "explain how a binary search tree's in-order traversal produces a sorted sequence\." as mastered/i,
    });
    expect(toggled).toHaveAttribute("aria-checked", "false");
  });

  describe("stat counts", () => {
    it("renders Open / Mastered / From rejections from the mock data", () => {
      render(<LevelUp />);

      expect(getStatValue("Open points")).toBe("5");
      expect(getStatValue("Mastered")).toBe("1");
      expect(getStatValue("From rejections")).toBe("6");
    });

    it("updates Open and Mastered counts when a checkbox is clicked", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(screen.getByRole("button", { name: /^algorithms\d*$/i }));
      await user.click(
        screen.getByRole("checkbox", {
          name: /mark "how would you find the longest substring without repeating characters\?" as mastered/i,
        }),
      );

      expect(getStatValue("Open points")).toBe("4");
      expect(getStatValue("Mastered")).toBe("2");
      expect(getStatValue("From rejections")).toBe("6");
    });
  });

  describe("with fake timers", () => {
    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("decrements From rejections when a weak point is removed", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(<LevelUp />);

      await user.click(screen.getByRole("button", { name: /^algorithms\d*$/i }));
      await user.click(
        screen.getByRole("button", {
          name: /remove "how would you find the longest substring without repeating characters\?"/i,
        }),
      );

      expect(getStatValue("From rejections")).toBe("5");

      await act(async () => {
        await vi.advanceTimersByTimeAsync(5000);
      });

      expect(getStatValue("From rejections")).toBe("5");
    });

    it("removes a weak point when 'Remove' is clicked", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(<LevelUp />);

      await user.click(screen.getByRole("button", { name: /^algorithms\d*$/i }));

      const removeButton = screen.getByRole("button", {
        name: /remove "how would you find the longest substring without repeating characters\?"/i,
      });
      await user.click(removeButton);

      expect(
        screen.queryByText(/longest substring/i),
      ).not.toBeInTheDocument();

      await act(async () => {
        await vi.advanceTimersByTimeAsync(5000);
      });

      expect(
        screen.queryByText(/longest substring/i),
      ).not.toBeInTheDocument();
    });
  });

  describe("undo delete", () => {
    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      vi.mocked(toast).mockClear();
      vi.mocked(toast.dismiss).mockClear();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("removes the item from the rendered list immediately and shows the toast", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /^algorithms\d*$/i }),
      );
      await user.click(
        screen.getByRole("button", {
          name: /remove "how would you find the longest substring without repeating characters\?"/i,
        }),
      );

      await act(async () => {
        await vi.advanceTimersByTimeAsync(100);
      });

      expect(toast).toHaveBeenCalledTimes(1);
      expect(toast).toHaveBeenCalledWith(
        "Question removed",
        expect.objectContaining({
          action: expect.objectContaining({ label: "Undo" }),
        }),
      );
      expect(
        screen.queryByText(/longest substring/i),
      ).not.toBeInTheDocument();
      expect(getStatValue("From rejections")).toBe("5");

      await act(async () => {
        await vi.advanceTimersByTimeAsync(5000);
      });
    });

    it("commits the deletion after 5s with no undo", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /^algorithms\d*$/i }),
      );
      await user.click(
        screen.getByRole("button", {
          name: /remove "how would you find the longest substring without repeating characters\?"/i,
        }),
      );

      await act(async () => {
        await vi.advanceTimersByTimeAsync(5000);
      });

      expect(
        screen.queryByText(/longest substring/i),
      ).not.toBeInTheDocument();
      expect(getStatValue("From rejections")).toBe("5");
    });

    it("restores the item when Undo is invoked", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /^algorithms\d*$/i }),
      );
      await user.click(
        screen.getByRole("button", {
          name: /remove "how would you find the longest substring without repeating characters\?"/i,
        }),
      );

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1000);
      });

      const action = vi.mocked(toast).mock.calls[0][1]!.action as {
        onClick: (e: never) => void;
      };
      const undoOnClick = action.onClick;
      act(() => {
        undoOnClick({} as never);
      });

      // advance well past the 5s window — should NOT remove
      await act(async () => {
        await vi.advanceTimersByTimeAsync(5000);
      });

      expect(screen.getByText(/longest substring/i)).toBeInTheDocument();
      expect(getStatValue("From rejections")).toBe("6");
      expect(toast.dismiss).toHaveBeenCalled();
    });

    it("commits a previously-pending deletion when a new one starts", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /^algorithms\d*$/i }),
      );

      await user.click(
        screen.getByRole("button", {
          name: /remove "how would you find the longest substring without repeating characters\?"/i,
        }),
      );

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1000);
      });

      expect(
        screen.queryByText(/longest substring/i),
      ).not.toBeInTheDocument();
      expect(getStatValue("From rejections")).toBe("5");

      await user.click(
        screen.getByRole("button", {
          name: /remove "explain how a binary search tree's in-order traversal produces a sorted sequence\."/i,
        }),
      );

      expect(
        screen.queryByText(/binary search tree's in-order traversal/i),
      ).not.toBeInTheDocument();
      expect(getStatValue("From rejections")).toBe("4");

      await act(async () => {
        await vi.advanceTimersByTimeAsync(5000);
      });

      expect(
        screen.queryByText(/longest substring/i),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByText(/binary search tree's in-order traversal/i),
      ).not.toBeInTheDocument();
      expect(getStatValue("From rejections")).toBe("4");
    });

    it("localizes the toast message and undo label in pt", async () => {
      // language change must happen before fake timers are activated
      vi.useRealTimers();
      await i18n.changeLanguage("pt");
      vi.useFakeTimers({ shouldAdvanceTime: true });

      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(<LevelUp />);

      await user.click(
        await screen.findByRole("button", { name: /^algoritmos\d*$/i }),
      );
      await user.click(
        screen.getByRole("button", {
          name: /remover "how would you find the longest substring without repeating characters\?"/i,
        }),
      );

      expect(toast).toHaveBeenCalledWith(
        "Pergunta removida",
        expect.objectContaining({
          action: expect.objectContaining({ label: "Desfazer" }),
        }),
      );

      // commit any pending deletion before teardown so no timers leak
      await act(async () => {
        await vi.advanceTimersByTimeAsync(5000);
      });
    });
  });

  describe("edit mode", () => {
    it("updates the rendered question after typing and saving", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(screen.getByRole("button", { name: /^algorithms\d*$/i }));
      await user.click(
        screen.getByRole("button", {
          name: /edit "how would you find the longest substring without repeating characters\?"/i,
        }),
      );

      const questionInput = screen.getByDisplayValue(
        /how would you find the longest substring without repeating characters\?/i,
      );
      await user.clear(questionInput);
      await user.type(questionInput, "Updated algorithms question");
      await user.click(screen.getByRole("button", { name: /^save$/i }));

      expect(
        screen.getByText("Updated algorithms question"),
      ).toBeInTheDocument();
      expect(
        screen.queryByText(/longest substring/i),
      ).not.toBeInTheDocument();
    });

    it("closes the edit area without changes when Cancel is clicked", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(screen.getByRole("button", { name: /^algorithms\d*$/i }));
      await user.click(
        screen.getByRole("button", {
          name: /edit "how would you find the longest substring without repeating characters\?"/i,
        }),
      );

      const questionInput = screen.getByDisplayValue(
        /how would you find the longest substring without repeating characters\?/i,
      );
      await user.clear(questionInput);
      await user.type(questionInput, "Should be discarded");
      await user.click(screen.getByRole("button", { name: /^cancel$/i }));

      expect(
        screen.queryByRole("button", { name: /^save$/i }),
      ).not.toBeInTheDocument();
      expect(
        screen.getByText(
          /how would you find the longest substring without repeating characters\?/i,
        ),
      ).toBeInTheDocument();
      expect(screen.queryByText("Should be discarded")).not.toBeInTheDocument();
    });

    it("updates the rendered answer after typing and saving", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(screen.getByRole("button", { name: /^algorithms\d*$/i }));
      await user.click(
        screen.getByRole("button", {
          name: /edit "how would you find the longest substring without repeating characters\?"/i,
        }),
      );

      const answerTextarea = screen.getByDisplayValue(/use a sliding window/i);
      await user.clear(answerTextarea);
      await user.type(answerTextarea, "A fresh updated answer");
      await user.click(screen.getByRole("button", { name: /^save$/i }));

      expect(screen.getByText("A fresh updated answer")).toBeInTheDocument();
      expect(
        screen.queryByText(/use a sliding window/i),
      ).not.toBeInTheDocument();
    });
  });

  describe("category management", () => {
    beforeEach(() => {
      vi.mocked(toast.success).mockClear();
    });

    it("collapses expanded categories on enter and restores them on exit", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /^algorithms\d*$/i }),
      );
      expect(
        screen.getByText(/longest substring/i),
      ).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: /edit categories/i }));

      expect(await screen.findByDisplayValue("Algorithms")).toBeInTheDocument();
      expect(screen.queryByText(/longest substring/i)).not.toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: /save & exit/i }));

      expect(await screen.findByText(/longest substring/i)).toBeInTheDocument();
    });

    it("creates a new category when a name is typed and Enter is pressed", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /add new category/i }),
      );
      const input = screen.getByPlaceholderText(/new category name/i);
      await user.type(input, "Frontend{enter}");

      expect(
        screen.getByRole("button", { name: /^frontend\d*$/i }),
      ).toBeInTheDocument();
      expect(toast.success).toHaveBeenCalledTimes(1);
    });

    it("ignores an empty add-category submission", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      const initialButtons = screen
        .getAllByRole("button")
        .filter((b) => /^(algorithms|system design|behavioral)\d*$/i.test(
          b.textContent ?? "",
        )).length;

      await user.click(
        screen.getByRole("button", { name: /add new category/i }),
      );
      const input = screen.getByPlaceholderText(/new category name/i);
      await user.type(input, "{enter}");

      expect(
        screen.queryByPlaceholderText(/new category name/i),
      ).not.toBeInTheDocument();
      expect(toast.success).not.toHaveBeenCalled();
      const afterButtons = screen
        .getAllByRole("button")
        .filter((b) => /^(algorithms|system design|behavioral)\d*$/i.test(
          b.textContent ?? "",
        )).length;
      expect(afterButtons).toBe(initialButtons);
    });

    it("cancels the add-category row on Escape", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /add new category/i }),
      );
      const input = screen.getByPlaceholderText(/new category name/i);
      await user.type(input, "Frontend{escape}");

      expect(
        screen.queryByPlaceholderText(/new category name/i),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: /^frontend\d*$/i }),
      ).not.toBeInTheDocument();
    });

    it("renames a category on Enter and reverts an empty blur", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(screen.getByRole("button", { name: /edit categories/i }));

      const renameInput = await screen.findByDisplayValue("Algorithms");
      await user.clear(renameInput);
      await user.type(renameInput, "Algos{enter}");

      await user.click(screen.getByRole("button", { name: /save & exit/i }));

      expect(
        await screen.findByRole("button", { name: /^algos\d*$/i }),
      ).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: /edit categories/i }));

      const renameInput2 = await screen.findByDisplayValue("Algos");
      await user.clear(renameInput2);
      // blur via tabbing away
      await user.tab();

      expect(screen.getByDisplayValue("Algos")).toBeInTheDocument();
    });

    it("changes the active color when a color dot is clicked", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(screen.getByRole("button", { name: /edit categories/i }));

      const renameInput = await screen.findByDisplayValue("Algorithms");
      const card = renameInput.closest("div")!;
      const colorGroup = within(card).getByRole("group", {
        name: /change category color/i,
      });
      const tealButton = within(colorGroup).getByRole("button", { name: "teal" });

      await user.click(tealButton);

      expect(tealButton).toHaveAttribute("aria-pressed", "true");
    });

    it("deletes a category and its weak points after confirming", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      expect(getStatValue("From rejections")).toBe("6");

      await user.click(screen.getByRole("button", { name: /edit categories/i }));

      const renameInput = await screen.findByDisplayValue("Algorithms");
      const card = renameInput.closest("div")!;
      await user.click(
        within(card).getByRole("button", { name: /delete category/i }),
      );

      const dialog = await screen.findByRole("dialog");
      expect(
        within(dialog).getByText(/delete "algorithms"\?/i),
      ).toBeInTheDocument();

      await user.click(
        within(dialog).getByRole("button", { name: /^delete category$/i }),
      );

      expect(screen.queryByDisplayValue("Algorithms")).not.toBeInTheDocument();
      expect(getStatValue("From rejections")).toBe("3");
    });

    it("keeps the category when delete is cancelled", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(screen.getByRole("button", { name: /edit categories/i }));

      const renameInput = await screen.findByDisplayValue("Algorithms");
      const card = renameInput.closest("div")!;
      await user.click(
        within(card).getByRole("button", { name: /delete category/i }),
      );

      const dialog = await screen.findByRole("dialog");
      await user.click(
        within(dialog).getByRole("button", { name: /keep it/i }),
      );

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(screen.getByDisplayValue("Algorithms")).toBeInTheDocument();
    });
  });

  describe("inline add question", () => {
    it("opens a form with question and answer inputs when the trigger is clicked", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /^algorithms\d*$/i }),
      );
      await user.click(
        screen.getByRole("button", { name: /^add question$/i }),
      );

      expect(screen.getByPlaceholderText(/^question$/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/^answer$/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /^save$/i })).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /^cancel$/i }),
      ).toBeInTheDocument();
    });

    it("adds a new weak point with the 'Added manually' pill on save", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /^algorithms\d*$/i }),
      );
      // existing items in algorithms remain present
      expect(screen.getByText(/longest substring/i)).toBeInTheDocument();

      await user.click(
        screen.getByRole("button", { name: /^add question$/i }),
      );
      await user.type(
        screen.getByPlaceholderText(/^question$/i),
        "What is hoisting?",
      );
      await user.type(
        screen.getByPlaceholderText(/^answer$/i),
        "JS lifts declarations to the top of their scope.",
      );
      await user.click(screen.getByRole("button", { name: /^save$/i }));

      expect(screen.getByText("What is hoisting?")).toBeInTheDocument();
      expect(screen.getAllByText(/added manually/i).length).toBeGreaterThanOrEqual(2);
      expect(screen.getByText(/longest substring/i)).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /^algorithms4$/i }),
      ).toBeInTheDocument();
    });

    it("disables Save when both fields are empty", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /^algorithms\d*$/i }),
      );
      await user.click(
        screen.getByRole("button", { name: /^add question$/i }),
      );

      expect(screen.getByRole("button", { name: /^save$/i })).toBeDisabled();
    });

    it("disables Save when fields contain only whitespace", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /^algorithms\d*$/i }),
      );
      await user.click(
        screen.getByRole("button", { name: /^add question$/i }),
      );
      await user.type(screen.getByPlaceholderText(/^question$/i), "   ");
      await user.type(screen.getByPlaceholderText(/^answer$/i), "   ");

      expect(screen.getByRole("button", { name: /^save$/i })).toBeDisabled();
    });

    it("disables Save when only the question is filled", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /^algorithms\d*$/i }),
      );
      await user.click(
        screen.getByRole("button", { name: /^add question$/i }),
      );
      await user.type(
        screen.getByPlaceholderText(/^question$/i),
        "Has a question",
      );

      expect(screen.getByRole("button", { name: /^save$/i })).toBeDisabled();
    });

    it("closes the form without adding when Cancel is clicked", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /^algorithms\d*$/i }),
      );
      await user.click(
        screen.getByRole("button", { name: /^add question$/i }),
      );
      await user.type(
        screen.getByPlaceholderText(/^question$/i),
        "Throwaway question",
      );
      await user.click(screen.getByRole("button", { name: /^cancel$/i }));

      expect(
        screen.queryByPlaceholderText(/^question$/i),
      ).not.toBeInTheDocument();
      expect(screen.queryByText("Throwaway question")).not.toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /^algorithms3$/i }),
      ).toBeInTheDocument();
    });

    it("advances focus from the question input to the answer textarea on Enter", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /^algorithms\d*$/i }),
      );
      await user.click(
        screen.getByRole("button", { name: /^add question$/i }),
      );

      const questionInput = screen.getByPlaceholderText(/^question$/i);
      const answerTextarea = screen.getByPlaceholderText(/^answer$/i);
      questionInput.focus();
      await user.keyboard("A question{Enter}");

      expect(answerTextarea).toHaveFocus();
    });

    it("saves on Enter from the answer textarea", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /^algorithms\d*$/i }),
      );
      await user.click(
        screen.getByRole("button", { name: /^add question$/i }),
      );
      await user.type(
        screen.getByPlaceholderText(/^question$/i),
        "Enter-saved question",
      );
      const answerTextarea = screen.getByPlaceholderText(/^answer$/i);
      answerTextarea.focus();
      await user.keyboard("Some answer{Enter}");

      expect(screen.getByText("Enter-saved question")).toBeInTheDocument();
      expect(
        screen.queryByPlaceholderText(/^question$/i),
      ).not.toBeInTheDocument();
    });

    it("does not save on Shift+Enter from the answer textarea", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /^algorithms\d*$/i }),
      );
      await user.click(
        screen.getByRole("button", { name: /^add question$/i }),
      );
      await user.type(
        screen.getByPlaceholderText(/^question$/i),
        "Should not be saved",
      );
      const answerTextarea = screen.getByPlaceholderText(/^answer$/i);
      answerTextarea.focus();
      await user.keyboard("Line 1{Shift>}{Enter}{/Shift}Line 2");

      expect(screen.getByPlaceholderText(/^question$/i)).toBeInTheDocument();
      expect(screen.queryByText("Should not be saved")).not.toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /^algorithms3$/i }),
      ).toBeInTheDocument();
    });

    it("closes the form on Escape from the answer textarea", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /^algorithms\d*$/i }),
      );
      await user.click(
        screen.getByRole("button", { name: /^add question$/i }),
      );
      const answerTextarea = screen.getByPlaceholderText(/^answer$/i);
      answerTextarea.focus();
      await user.keyboard("{Escape}");

      expect(
        screen.queryByPlaceholderText(/^question$/i),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByPlaceholderText(/^answer$/i),
      ).not.toBeInTheDocument();
    });

    it("only allows one form open at a time across categories", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /^algorithms\d*$/i }),
      );
      await user.click(
        screen.getByRole("button", { name: /^behavioral\d*$/i }),
      );

      const triggers = screen.getAllByRole("button", {
        name: /^add question$/i,
      });
      expect(triggers).toHaveLength(2);

      await user.click(triggers[0]);
      expect(screen.getAllByPlaceholderText(/^question$/i)).toHaveLength(1);
      // one trigger remains (in the other category)
      expect(
        screen.getAllByRole("button", { name: /^add question$/i }),
      ).toHaveLength(1);

      await user.click(
        screen.getByRole("button", { name: /^add question$/i }),
      );

      // still only one form
      expect(screen.getAllByPlaceholderText(/^question$/i)).toHaveLength(1);
      // and the previously-clicked category's trigger is back
      expect(
        screen.getAllByRole("button", { name: /^add question$/i }),
      ).toHaveLength(1);
    });

    it("closes the form when entering edit mode", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);

      await user.click(
        screen.getByRole("button", { name: /^algorithms\d*$/i }),
      );
      await user.click(
        screen.getByRole("button", { name: /^add question$/i }),
      );
      expect(screen.getByPlaceholderText(/^question$/i)).toBeInTheDocument();

      await user.click(
        screen.getByRole("button", { name: /edit categories/i }),
      );

      expect(await screen.findByDisplayValue("Algorithms")).toBeInTheDocument();
      expect(
        screen.queryByPlaceholderText(/^question$/i),
      ).not.toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: /save & exit/i }));

      // re-expanding the category should not re-open the form
      expect(
        await screen.findByText(/longest substring/i),
      ).toBeInTheDocument();
      expect(
        screen.queryByPlaceholderText(/^question$/i),
      ).not.toBeInTheDocument();
    });

    it("localizes the 'Added manually' pill in pt", async () => {
      const user = userEvent.setup();
      render(<LevelUp />);
      await i18n.changeLanguage("pt");

      await user.click(
        await screen.findByRole("button", { name: /^algoritmos\d*$/i }),
      );
      await user.click(
        screen.getByRole("button", { name: /^adicionar pergunta$/i }),
      );
      await user.type(
        screen.getByPlaceholderText(/^pergunta$/i),
        "Pergunta nova",
      );
      await user.type(
        screen.getByPlaceholderText(/^resposta$/i),
        "Resposta nova",
      );
      await user.click(screen.getByRole("button", { name: /^salvar$/i }));

      expect(screen.getByText("Pergunta nova")).toBeInTheDocument();
      expect(screen.getByText(/adicionado manualmente/i)).toBeInTheDocument();
    });
  });
});
