import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import { WeakPointItem } from "@/pages/LevelUp/components/WeakPointItem";
import type { WeakPoint } from "@/pages/LevelUp/types";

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

const baseWeakPoint = (overrides: Partial<WeakPoint> = {}): WeakPoint => ({
  id: "wp-test",
  categoryId: "algorithms",
  question: "What is a hash map?",
  answer: "A key/value structure with O(1) average lookup.",
  sourceJob: "Senior Frontend @ Acme",
  mastered: false,
  ...overrides,
});

const baseProps = (weakPoint: WeakPoint) => ({
  weakPoint,
  isEditing: false,
  isRemoving: false,
  onToggleMastered: vi.fn(),
  onStartEdit: vi.fn(),
  onCancelEdit: vi.fn(),
  onSaveEdit: vi.fn(),
  onRemove: vi.fn(),
});

describe("WeakPointItem", () => {
  it("renders the From {{stage}} badge when sourceStage is set", () => {
    const wp = baseWeakPoint({
      sourceStage: { id: "stg-x", name: "System design" },
    });

    render(<WeakPointItem {...baseProps(wp)} />);

    expect(screen.getByText(/from system design/i)).toBeInTheDocument();
  });

  it("does not render any stage badge when sourceStage is absent", () => {
    const wp = baseWeakPoint();

    render(<WeakPointItem {...baseProps(wp)} />);

    expect(screen.queryByText(/^from /i)).not.toBeInTheDocument();
  });
});
