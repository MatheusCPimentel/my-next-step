import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import { AttentionPointsCard } from "@/pages/ResumeAnalyzer/components/AttentionPointsCard";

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

describe("AttentionPointsCard", () => {
  it("renders every item passed via props", () => {
    const items = [
      "Education section is sparse",
      "No mention of side projects",
      "Tooling list is broad",
    ];
    render(<AttentionPointsCard items={items} />);

    for (const item of items) {
      expect(screen.getByText(item)).toBeInTheDocument();
    }
  });

  it("renders the title without any list items when items is empty", () => {
    render(<AttentionPointsCard items={[]} />);

    expect(
      screen.getByRole("heading", { name: /attention points/i }),
    ).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });
});
