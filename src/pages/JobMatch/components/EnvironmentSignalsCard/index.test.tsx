import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import { EnvironmentSignalsCard } from "@/pages/JobMatch/components/EnvironmentSignalsCard";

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

describe("EnvironmentSignalsCard", () => {
  it("renders the Environment assessment heading", () => {
    render(
      <EnvironmentSignalsCard
        signals={[{ type: "positive", text: "Remote-first" }]}
      />,
    );

    expect(screen.getByText("Environment assessment")).toBeInTheDocument();
  });

  it("renders one bullet per signal with the signal text", () => {
    render(
      <EnvironmentSignalsCard
        signals={[
          { type: "positive", text: "Remote-first culture" },
          { type: "warning", text: "Fast-paced environment" },
          { type: "negative", text: "Reports of churn" },
        ]}
      />,
    );

    expect(screen.getByText("Remote-first culture")).toBeInTheDocument();
    expect(screen.getByText("Fast-paced environment")).toBeInTheDocument();
    expect(screen.getByText("Reports of churn")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("uses bg-teal for positive dots", () => {
    render(
      <EnvironmentSignalsCard
        signals={[{ type: "positive", text: "Remote-first" }]}
      />,
    );

    const dot = screen.getByRole("listitem").querySelector("span");
    expect(dot).not.toBeNull();
    expect(dot).toHaveClass("bg-teal");
  });

  it("uses bg-amber for warning dots", () => {
    render(
      <EnvironmentSignalsCard
        signals={[{ type: "warning", text: "On-call rotation" }]}
      />,
    );

    const dot = screen.getByRole("listitem").querySelector("span");
    expect(dot).not.toBeNull();
    expect(dot).toHaveClass("bg-amber");
  });

  it("uses bg-red-500 for negative dots", () => {
    render(
      <EnvironmentSignalsCard
        signals={[{ type: "negative", text: "Reports of churn" }]}
      />,
    );

    const dot = screen.getByRole("listitem").querySelector("span");
    expect(dot).not.toBeNull();
    expect(dot).toHaveClass("bg-red-500");
  });
});
