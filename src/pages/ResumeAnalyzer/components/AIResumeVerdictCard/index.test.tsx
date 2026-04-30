import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import { AIResumeVerdictCard } from "@/pages/ResumeAnalyzer/components/AIResumeVerdictCard";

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

describe("AIResumeVerdictCard", () => {
  it("renders the AI Resume Verdict title", () => {
    render(<AIResumeVerdictCard verdict="Solid resume overall." />);

    expect(
      screen.getByRole("heading", { name: /ai resume verdict/i }),
    ).toBeInTheDocument();
  });

  it("renders the verdict text passed via props", () => {
    const verdict =
      "You have shipped production work and your skills are aligned to the role.";
    render(<AIResumeVerdictCard verdict={verdict} />);

    expect(screen.getByText(verdict)).toBeInTheDocument();
  });

});
