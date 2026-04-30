import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Board } from "@/pages/Board";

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

describe("Board (initial render)", () => {
  it("renders the Add Column placeholder and no column header is in edit mode on mount", () => {
    render(
      <TooltipProvider>
        <Board />
      </TooltipProvider>,
    );

    expect(
      screen.getByRole("button", { name: /add column/i }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});
