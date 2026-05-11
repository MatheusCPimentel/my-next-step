import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import { SkillsBreakdownCard } from "@/pages/JobMatch/components/SkillsBreakdownCard";
import type { Skill } from "@/pages/Board/types";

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

const required: Skill[] = [
  { name: "React", variant: "success" },
  { name: "TypeScript", variant: "success" },
  { name: "GraphQL", variant: "danger" },
];

const niceToHave: Skill[] = [
  { name: "Next.js", variant: "success" },
  { name: "Docker", variant: "warning" },
];

describe("SkillsBreakdownCard", () => {
  it("renders the main Skills breakdown heading", () => {
    render(<SkillsBreakdownCard required={required} niceToHave={niceToHave} />);

    expect(screen.getByText("Skills breakdown")).toBeInTheDocument();
  });

  it("renders both sub-section labels", () => {
    render(<SkillsBreakdownCard required={required} niceToHave={niceToHave} />);

    expect(screen.getByText("Required skills")).toBeInTheDocument();
    expect(screen.getByText("Nice to have skills")).toBeInTheDocument();
  });

  it("renders every required skill name", () => {
    render(<SkillsBreakdownCard required={required} niceToHave={niceToHave} />);

    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("TypeScript")).toBeInTheDocument();
    expect(screen.getByText("GraphQL")).toBeInTheDocument();
  });

  it("renders every nice-to-have skill name", () => {
    render(<SkillsBreakdownCard required={required} niceToHave={niceToHave} />);

    expect(screen.getByText("Next.js")).toBeInTheDocument();
    expect(screen.getByText("Docker")).toBeInTheDocument();
  });

  it("renders the Nice to have heading even when the niceToHave array is empty", () => {
    render(<SkillsBreakdownCard required={required} niceToHave={[]} />);

    expect(screen.getByText("Nice to have skills")).toBeInTheDocument();
    expect(screen.queryByText("Next.js")).not.toBeInTheDocument();
    expect(screen.queryByText("Docker")).not.toBeInTheDocument();
  });

  it("renders the Required heading even when the required array is empty", () => {
    render(<SkillsBreakdownCard required={[]} niceToHave={niceToHave} />);

    expect(screen.getByText("Required skills")).toBeInTheDocument();
    expect(screen.queryByText("React")).not.toBeInTheDocument();
  });
});
