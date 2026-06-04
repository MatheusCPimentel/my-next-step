import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { ReactElement } from "react";
import { render as rtlRender, screen, type RenderResult } from "@testing-library/react";
import i18n from "@/i18n";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CompensationCard } from "@/pages/JobMatch/components/CompensationCard";
import type { Salary } from "@/pages/Board/types";

function render(ui: ReactElement): RenderResult {
  return rtlRender(<TooltipProvider>{ui}</TooltipProvider>);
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

const makeSalary = (overrides: Partial<Salary> = {}): Salary => ({
  min: 150000,
  max: null,
  currency: "USD",
  period: "year",
  ...overrides,
});

describe("CompensationCard", () => {
  it("renders the formatted salary string when salary is provided", () => {
    render(
      <CompensationCard
        salary={makeSalary()}
        contractType="Full-time"
        workType="Remote"
      />,
    );

    expect(screen.getByText(/\$150,000/)).toBeInTheDocument();
    expect(screen.getByText(/per year/i)).toBeInTheDocument();
  });

  it("renders an em-dash when salary is undefined", () => {
    render(
      <CompensationCard contractType="Full-time" workType="Remote" />,
    );

    expect(screen.getByText("—")).toBeInTheDocument();
  });
});
