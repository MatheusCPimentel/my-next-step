import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import i18n from "@/i18n";
import { LevelUp } from "@/pages/LevelUp";

vi.mock("sonner", async () => {
  const actual = await vi.importActual<typeof import("sonner")>("sonner");
  return {
    ...actual,
    toast: {
      success: vi.fn(),
      error: vi.fn(),
      dismiss: vi.fn(),
    },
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

      await act(async () => {
        await vi.advanceTimersByTimeAsync(250);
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

      await act(async () => {
        await vi.advanceTimersByTimeAsync(250);
      });

      expect(
        screen.queryByText(/longest substring/i),
      ).not.toBeInTheDocument();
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

      await user.click(screen.getByRole("button", { name: /exit edit mode/i }));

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

      await user.click(screen.getByRole("button", { name: /exit edit mode/i }));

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
});
