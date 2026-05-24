import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MagicLoading } from "@/components/MagicLoading";

describe("MagicLoading", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the first message immediately on mount", () => {
    render(<MagicLoading messages={["Analyzing", "Crunching"]} />);

    expect(screen.getByText("Analyzing")).toBeInTheDocument();
  });

  it("cycles to the next message after 1500ms", async () => {
    render(<MagicLoading messages={["Analyzing", "Crunching"]} />);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });

    expect(screen.getByText("Crunching")).toBeInTheDocument();
  });

  it("wraps around back to the first message after the last one", async () => {
    render(<MagicLoading messages={["Analyzing", "Crunching"]} />);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });

    expect(screen.getByText("Analyzing")).toBeInTheDocument();
  });

  it("renders the subtitle when the subtitle prop is provided", () => {
    render(
      <MagicLoading messages={["Analyzing"]} subtitle="Hang tight" />,
    );

    expect(screen.getByText("Hang tight")).toBeInTheDocument();
  });

  it("does not render a subtitle element when the subtitle prop is omitted", () => {
    render(<MagicLoading messages={["Analyzing"]} />);

    expect(screen.queryByText("Hang tight")).not.toBeInTheDocument();
  });

  it("exposes the floating message card with role='status'", () => {
    render(<MagicLoading messages={["Analyzing"]} />);

    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("hides the decorative skeleton container from the accessibility tree", () => {
    const { container } = render(<MagicLoading messages={["Analyzing"]} />);
    const skeleton = container.querySelector(
      '[aria-hidden="true"]:not(svg)',
    );

    expect(skeleton).not.toBeNull();
  });

  it("renders a multi-row skeleton by default", () => {
    const { container } = render(<MagicLoading messages={["Analyzing"]} />);
    const skeleton = container.querySelector(
      '[aria-hidden="true"]:not(svg)',
    );

    expect(skeleton).not.toBeNull();
    expect(skeleton!.children.length).toBeGreaterThan(1);
  });

  it("renders a single-block skeleton when compact is true", () => {
    const { container } = render(
      <MagicLoading messages={["Analyzing"]} compact />,
    );
    const skeleton = container.querySelector(
      '[aria-hidden="true"]:not(svg)',
    );

    expect(skeleton).not.toBeNull();
    expect(skeleton!.children.length).toBe(1);
  });

  it("still renders the floating message card when compact is true", () => {
    render(<MagicLoading messages={["Analyzing"]} compact />);

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("Analyzing")).toBeInTheDocument();
  });

  it("marks the Sparkles icon as aria-hidden", () => {
    const { container } = render(<MagicLoading messages={["Analyzing"]} />);
    const hiddenSvgs = container.querySelectorAll('svg[aria-hidden="true"]');

    expect(hiddenSvgs.length).toBeGreaterThan(0);
  });

  it("does not advance the displayed text when only one message is provided", async () => {
    render(<MagicLoading messages={["Only one"]} />);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });

    expect(screen.getByText("Only one")).toBeInTheDocument();
  });

  it("resets to index 0 when the messages array length changes", async () => {
    const { rerender } = render(
      <MagicLoading messages={["A", "B", "C"]} />,
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });
    expect(screen.getByText("B")).toBeInTheDocument();

    rerender(<MagicLoading messages={["X", "Y"]} />);

    expect(screen.getByText("X")).toBeInTheDocument();
  });

  it("applies a numeric minHeight as a pixel value on the inline style", () => {
    const { container } = render(
      <MagicLoading messages={["Analyzing"]} minHeight={320} />,
    );
    const root = container.firstChild as HTMLElement;

    expect(root.style.minHeight).toBe("320px");
  });
});
