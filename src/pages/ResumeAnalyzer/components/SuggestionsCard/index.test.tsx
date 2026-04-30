import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import { SuggestionsCard } from "@/pages/ResumeAnalyzer/components/SuggestionsCard";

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

describe("SuggestionsCard", () => {
  it("renders every item passed via props", () => {
    const items = [
      "Add a 2–3 sentence professional summary",
      "Expand role descriptions with metrics",
      "Mention open-source contributions",
    ];
    render(<SuggestionsCard items={items} />);

    for (const item of items) {
      expect(screen.getByText(item)).toBeInTheDocument();
    }
  });

  it("renders the title without any list items when items is empty", () => {
    render(<SuggestionsCard items={[]} />);

    expect(
      screen.getByRole("heading", { name: /^suggestions$/i }),
    ).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });
});
