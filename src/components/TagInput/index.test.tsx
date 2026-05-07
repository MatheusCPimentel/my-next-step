import { describe, expect, it, vi, beforeAll, beforeEach, afterEach } from "vitest";
import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "@/i18n";
import { TagInput } from "@/components/TagInput";
import type { Skill, SkillVariant } from "@/pages/Board/types";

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

const makeSkill = (overrides: Partial<Skill> = {}): Skill => ({
  name: "React",
  variant: "neutral",
  ...overrides,
});

interface HarnessProps {
  initial?: Skill[];
  isEditable?: boolean;
  defaultVariant?: SkillVariant;
  placeholder?: string;
  onChange?: (skills: Skill[]) => void;
}

function Harness({
  initial = [],
  isEditable = true,
  defaultVariant,
  placeholder,
  onChange,
}: HarnessProps) {
  const [value, setValue] = useState<Skill[]>(initial);
  return (
    <TagInput
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
      isEditable={isEditable}
      defaultVariant={defaultVariant}
      placeholder={placeholder}
    />
  );
}

describe("TagInput", () => {
  it("appends a new tag with the default neutral variant when Enter is pressed with non-empty input", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} placeholder="Add skill" />);

    const input = screen.getByPlaceholderText("Add skill");
    await user.type(input, "TypeScript{Enter}");

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith([
      { name: "TypeScript", variant: "neutral" },
    ]);
  });

  it("uses defaultVariant when provided", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Harness
        onChange={onChange}
        defaultVariant="success"
        placeholder="Add skill"
      />,
    );

    await user.type(screen.getByPlaceholderText("Add skill"), "Go{Enter}");

    expect(onChange).toHaveBeenLastCalledWith([
      { name: "Go", variant: "success" },
    ]);
  });

  it("appends a tag when the arrow button is clicked", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} placeholder="Add skill" />);

    await user.type(screen.getByPlaceholderText("Add skill"), "Vitest");
    await user.click(screen.getByRole("button", { name: /add tag/i }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith([
      { name: "Vitest", variant: "neutral" },
    ]);
  });

  it("trims whitespace around the entered tag name", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} placeholder="Add skill" />);

    await user.type(
      screen.getByPlaceholderText("Add skill"),
      "  Tailwind  {Enter}",
    );

    expect(onChange).toHaveBeenLastCalledWith([
      { name: "Tailwind", variant: "neutral" },
    ]);
  });

  it("clears the input draft after a successful commit", async () => {
    const user = userEvent.setup();
    render(<Harness placeholder="Add skill" />);

    const input = screen.getByPlaceholderText("Add skill") as HTMLInputElement;
    await user.type(input, "React{Enter}");

    expect(input.value).toBe("");
  });

  it("does not append a tag for an empty input", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} placeholder="Add skill" />);

    await user.click(screen.getByPlaceholderText("Add skill"));
    await user.keyboard("{Enter}");

    expect(onChange).not.toHaveBeenCalled();
  });

  it("does not append a tag for whitespace-only input", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} placeholder="Add skill" />);

    await user.type(screen.getByPlaceholderText("Add skill"), "   {Enter}");

    expect(onChange).not.toHaveBeenCalled();
  });

  it("ignores a click on the arrow button when the input is empty", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} placeholder="Add skill" />);

    await user.click(screen.getByRole("button", { name: /add tag/i }));

    expect(onChange).not.toHaveBeenCalled();
  });

  it("ignores a click on the arrow button when the input contains only whitespace", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} placeholder="Add skill" />);

    await user.type(screen.getByPlaceholderText("Add skill"), "   ");
    await user.click(screen.getByRole("button", { name: /add tag/i }));

    expect(onChange).not.toHaveBeenCalled();
  });

  it("removes a pill when its X button is clicked", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Harness
        initial={[
          makeSkill({ name: "React" }),
          makeSkill({ name: "TypeScript" }),
        ]}
        onChange={onChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: /remove react/i }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith([
      { name: "TypeScript", variant: "neutral" },
    ]);
  });

  it("renders only pills (no input or arrow button) when isEditable is false", () => {
    render(
      <Harness
        isEditable={false}
        initial={[makeSkill({ name: "React" })]}
        placeholder="Add skill"
      />,
    );

    expect(screen.queryByPlaceholderText("Add skill")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /add tag/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /remove react/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("React")).toBeInTheDocument();
  });

  it("returns null when isEditable is false and value is empty", () => {
    const { container } = render(<Harness isEditable={false} initial={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  describe("duplicate prevention", () => {
    it("does not append a tag when the same name is submitted twice in a row", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(<Harness onChange={onChange} placeholder="Add skill" />);

      const input = screen.getByPlaceholderText("Add skill");
      await user.type(input, "React{Enter}");
      await user.type(input, "React{Enter}");

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenLastCalledWith([
        { name: "React", variant: "neutral" },
      ]);
    });

    it("treats names as case-insensitive when checking for duplicates", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <Harness
          initial={[makeSkill({ name: "react" })]}
          onChange={onChange}
          placeholder="Add skill"
        />,
      );

      await user.type(screen.getByPlaceholderText("Add skill"), "REACT{Enter}");

      expect(onChange).not.toHaveBeenCalled();
    });

    it("ignores surrounding whitespace when checking for duplicates", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <Harness
          initial={[makeSkill({ name: "react" })]}
          onChange={onChange}
          placeholder="Add skill"
        />,
      );

      await user.type(
        screen.getByPlaceholderText("Add skill"),
        "  react  {Enter}",
      );

      expect(onChange).not.toHaveBeenCalled();
    });

    it("clears the input draft after a duplicate submission", async () => {
      const user = userEvent.setup();
      render(
        <Harness
          initial={[makeSkill({ name: "React" })]}
          placeholder="Add skill"
        />,
      );

      const input = screen.getByPlaceholderText("Add skill") as HTMLInputElement;
      await user.type(input, "React{Enter}");

      expect(input.value).toBe("");
    });
  });
});

// Deliberate exception to the project's "don't test Tailwind classes" rule
// (see .claude/rules/testing.md). The chip restyle (full-radius pill, 11px
// font, dropped border, new variant palette) ships without a snapshot
// strategy, so we lock the visual contract via class-fragment assertions
// in lieu of pixel-level coverage. If chip styling moves to a CSS module
// or design-token util, replace these with a single token-name assertion.
describe("TagInput chip variants (visual restyle)", () => {
  it("renders a success chip with the teal pill style and a teal dot", () => {
    render(
      <TagInput
        value={[{ name: "React", variant: "success" }]}
        onChange={() => {}}
        isEditable={false}
      />,
    );

    const chip = screen.getByText("React");
    expect(chip).toHaveClass("bg-teal/15");
    expect(chip).toHaveClass("text-teal-200");
    expect(chip).toHaveClass("rounded-full");
    expect(chip).toHaveClass("text-[11px]");
    expect(chip.className).not.toContain(" border ");

    const dot = chip.querySelector("span");
    expect(dot).not.toBeNull();
    expect(dot).toHaveClass("bg-teal");
    expect(dot).toHaveClass("w-1");
    expect(dot).toHaveClass("h-1");
  });

  it("renders a warning chip with the amber pill style and an amber dot", () => {
    render(
      <TagInput
        value={[{ name: "Node.js", variant: "warning" }]}
        onChange={() => {}}
        isEditable={false}
      />,
    );

    const chip = screen.getByText("Node.js");
    expect(chip).toHaveClass("bg-amber/15");
    expect(chip).toHaveClass("text-amber-200");
    expect(chip).toHaveClass("rounded-full");
    expect(chip).toHaveClass("text-[11px]");
    expect(chip.className).not.toContain(" border ");

    const dot = chip.querySelector("span");
    expect(dot).not.toBeNull();
    expect(dot).toHaveClass("bg-amber");
    expect(dot).toHaveClass("w-1");
    expect(dot).toHaveClass("h-1");
  });

  it("renders a danger chip with the red pill style and a red dot", () => {
    render(
      <TagInput
        value={[{ name: "GraphQL", variant: "danger" }]}
        onChange={() => {}}
        isEditable={false}
      />,
    );

    const chip = screen.getByText("GraphQL");
    expect(chip).toHaveClass("bg-red-500/15");
    expect(chip).toHaveClass("text-red-200");
    expect(chip).toHaveClass("rounded-full");
    expect(chip).toHaveClass("text-[11px]");
    expect(chip.className).not.toContain(" border ");

    const dot = chip.querySelector("span");
    expect(dot).not.toBeNull();
    expect(dot).toHaveClass("bg-red-500");
    expect(dot).toHaveClass("w-1");
    expect(dot).toHaveClass("h-1");
  });

  it("renders a neutral chip without a dot", () => {
    render(
      <TagInput
        value={[{ name: "Tailwind", variant: "neutral" }]}
        onChange={() => {}}
        isEditable={false}
      />,
    );

    const chip = screen.getByText("Tailwind");
    expect(chip).toHaveClass("bg-overlay");
    expect(chip).toHaveClass("text-secondary");
    expect(chip).toHaveClass("rounded-full");
    expect(chip.querySelector("span")).toBeNull();
  });
});
