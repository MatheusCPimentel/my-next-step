import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DndContext } from "@dnd-kit/core";
import i18n from "@/i18n";
import { AddColumnButton } from "@/pages/Board/components/AddColumnButton";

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

interface HarnessProps {
  onAdd?: (label: string) => void;
  onCancel?: () => void;
  disabled?: boolean;
  initialEditing?: boolean;
  wrapInDnd?: boolean;
}

function Harness({
  onAdd = vi.fn(),
  onCancel,
  disabled,
  initialEditing = false,
  wrapInDnd = false,
}: HarnessProps) {
  const [editing, setEditing] = useState(initialEditing);
  const button = (
    <AddColumnButton
      onAdd={onAdd}
      onCancel={onCancel}
      editing={editing}
      onEditingChange={setEditing}
      disabled={disabled}
    />
  );
  return wrapInDnd ? <DndContext>{button}</DndContext> : button;
}

describe("AddColumnButton", () => {
  it("renders nothing when disabled (20-column cap)", () => {
    const onAdd = vi.fn();
    const { container } = render(<Harness onAdd={onAdd} disabled={true} />);

    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole("button", { name: /add column/i })).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText("Column name")).not.toBeInTheDocument();
  });

  it("renders the trigger button when enabled", () => {
    render(<Harness />);

    expect(screen.getByRole("button", { name: /add column/i })).toBeInTheDocument();
  });

  it("enters editing mode and shows input on click", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole("button", { name: /add column/i }));

    expect(screen.getByPlaceholderText("Column name")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /add column/i })).not.toBeInTheDocument();
  });

  it("commits a non-empty value on Enter and calls onAdd with the trimmed label", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<Harness onAdd={onAdd} />);

    await user.click(screen.getByRole("button", { name: /add column/i }));
    const input = screen.getByPlaceholderText("Column name");
    await user.type(input, "  Phone Screen  {Enter}");

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith("Phone Screen");
  });

  it("does not call onAdd when Enter is pressed with an empty value", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<Harness onAdd={onAdd} />);

    await user.click(screen.getByRole("button", { name: /add column/i }));
    const input = screen.getByPlaceholderText("Column name");
    await user.type(input, "{Enter}");

    expect(onAdd).not.toHaveBeenCalled();
  });

  it("does not call onAdd when Enter is pressed with only whitespace", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<Harness onAdd={onAdd} />);

    await user.click(screen.getByRole("button", { name: /add column/i }));
    const input = screen.getByPlaceholderText("Column name");
    await user.type(input, "    {Enter}");

    expect(onAdd).not.toHaveBeenCalled();
  });

  it("cancels editing and discards input on Escape", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<Harness onAdd={onAdd} />);

    await user.click(screen.getByRole("button", { name: /add column/i }));
    const input = screen.getByPlaceholderText("Column name");
    await user.type(input, "Draft");
    await user.keyboard("{Escape}");

    expect(onAdd).not.toHaveBeenCalled();
    expect(screen.queryByPlaceholderText("Column name")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /add column/i })).toBeInTheDocument();
  });

  it("calls onCancel on Escape", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(<Harness onCancel={onCancel} />);

    await user.click(screen.getByRole("button", { name: /add column/i }));
    await user.type(screen.getByPlaceholderText("Column name"), "Draft");
    await user.keyboard("{Escape}");

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("calls onCancel on blur with an empty input", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    const onCancel = vi.fn();
    render(<Harness onAdd={onAdd} onCancel={onCancel} />);

    await user.click(screen.getByRole("button", { name: /add column/i }));
    fireEvent.blur(screen.getByPlaceholderText("Column name"));

    expect(onAdd).not.toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("clears the draft after a successful commit so the next session starts empty", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<Harness onAdd={onAdd} />);

    await user.click(screen.getByRole("button", { name: /add column/i }));
    await user.type(screen.getByPlaceholderText("Column name"), "First{Enter}");

    await user.click(screen.getByRole("button", { name: /add column/i }));
    const input = screen.getByPlaceholderText("Column name");
    expect(input).toHaveValue("");
  });

  it("clears the draft after Escape so reopening starts empty", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole("button", { name: /add column/i }));
    await user.type(screen.getByPlaceholderText("Column name"), "Throwaway");
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: /add column/i }));
    expect(screen.getByPlaceholderText("Column name")).toHaveValue("");
  });

  it("commits via onAdd on blur with a non-empty trimmed value", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<Harness onAdd={onAdd} />);

    await user.click(screen.getByRole("button", { name: /add column/i }));
    const input = screen.getByPlaceholderText("Column name");
    await user.type(input, "  Final Round  ");
    fireEvent.blur(input);

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith("Final Round");
  });

  it("does not call onAdd on blur with an empty input", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<Harness onAdd={onAdd} />);

    await user.click(screen.getByRole("button", { name: /add column/i }));
    fireEvent.blur(screen.getByPlaceholderText("Column name"));

    expect(onAdd).not.toHaveBeenCalled();
  });

  it("focuses the input automatically when entering edit mode", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole("button", { name: /add column/i }));

    expect(screen.getByPlaceholderText("Column name")).toHaveFocus();
  });

  it("focuses the input when editing flips on externally", () => {
    render(<Harness initialEditing={true} />);

    expect(screen.getByPlaceholderText("Column name")).toHaveFocus();
  });

  describe("droppable wiring", () => {
    it("still enters editing mode on click when wrapped in a DndContext", async () => {
      const user = userEvent.setup();
      render(<Harness wrapInDnd />);

      await user.click(screen.getByRole("button", { name: /add column/i }));

      expect(screen.getByPlaceholderText("Column name")).toBeInTheDocument();
    });
  });
});
