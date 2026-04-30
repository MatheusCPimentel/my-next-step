import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import { StrengthsCard } from "@/pages/ResumeAnalyzer/components/StrengthsCard";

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

describe("StrengthsCard", () => {
  it("renders every item passed via props", () => {
    const items = [
      "Strong technical skills",
      "Quantified achievements",
      "Clear career progression",
    ];
    render(<StrengthsCard items={items} />);

    for (const item of items) {
      expect(screen.getByText(item)).toBeInTheDocument();
    }
  });

  it("renders the title without any list items when items is empty", () => {
    render(<StrengthsCard items={[]} />);

    expect(
      screen.getByRole("heading", { name: /^strengths$/i }),
    ).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });
});
