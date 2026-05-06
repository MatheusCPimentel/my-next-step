import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import { ActivityRow } from ".";
import type { Activity } from "../../types";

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

const makeActivity = (overrides: Partial<Activity> = {}): Activity => ({
  id: "a-discarded",
  kind: "discarded",
  company: "Acme Corp",
  timeAgo: "2 weeks ago",
  ...overrides,
});

describe("ActivityRow", () => {
  it("renders the discarded copy with the company name when kind is discarded", () => {
    render(<ActivityRow activity={makeActivity()} />);

    expect(screen.getByText(/discarded/i)).toBeInTheDocument();
    expect(screen.getByText("Acme Corp")).toBeInTheDocument();
    expect(screen.getByText("2 weeks ago")).toBeInTheDocument();
  });
});
