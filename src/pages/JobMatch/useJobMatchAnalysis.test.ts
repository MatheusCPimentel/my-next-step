import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { act, renderHook } from "@testing-library/react";
import i18n from "@/i18n";
import { useJobMatchAnalysis } from "@/pages/JobMatch/useJobMatchAnalysis";

const makeStartArgs = (
  overrides: Partial<
    Parameters<ReturnType<typeof useJobMatchAnalysis>["start"]>[0]
  > = {},
) => ({
  title: "Senior Frontend Engineer",
  description: "Build great products with React and TypeScript.",
  additionalContext: "Recruiter said budget is flexible",
  ...overrides,
});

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

describe("useJobMatchAnalysis", () => {
  it("starts in idle with no submittedInput", () => {
    const { result } = renderHook(() => useJobMatchAnalysis());

    expect(result.current.status).toBe("idle");
    expect(result.current.submittedInput).toBeNull();
  });

  it("exposes a non-empty array of loading message strings", () => {
    const { result } = renderHook(() => useJobMatchAnalysis());

    expect(Array.isArray(result.current.loadingMessages)).toBe(true);
    expect(result.current.loadingMessages.length).toBeGreaterThan(0);
    for (const message of result.current.loadingMessages) {
      expect(typeof message).toBe("string");
      expect(message.length).toBeGreaterThan(0);
    }
  });

  describe("start", () => {
    it("captures the submitted input verbatim and transitions to loading", () => {
      const { result } = renderHook(() => useJobMatchAnalysis());

      act(() => {
        result.current.start(makeStartArgs());
      });

      expect(result.current.status).toBe("loading");
      expect(result.current.submittedInput).toEqual({
        title: "Senior Frontend Engineer",
        description: "Build great products with React and TypeScript.",
        additionalContext: "Recruiter said budget is flexible",
      });
    });

    it("defaults additionalContext to empty string when not provided", () => {
      const { result } = renderHook(() => useJobMatchAnalysis());

      act(() => {
        result.current.start({
          title: "Backend Engineer",
          description: "Work on APIs.",
        });
      });

      expect(result.current.submittedInput?.additionalContext).toBe("");
    });
  });

  describe("loading -> done timer", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("transitions to done after exactly 7500ms", () => {
      const { result } = renderHook(() => useJobMatchAnalysis());

      act(() => {
        result.current.start(makeStartArgs());
      });

      act(() => {
        vi.advanceTimersByTime(7499);
      });
      expect(result.current.status).toBe("loading");

      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(result.current.status).toBe("done");
    });

    it("preserves submittedInput after the loading -> done transition", () => {
      const { result } = renderHook(() => useJobMatchAnalysis());
      const args = makeStartArgs({ title: "Staff Engineer" });

      act(() => {
        result.current.start(args);
      });
      act(() => {
        vi.advanceTimersByTime(7500);
      });

      expect(result.current.status).toBe("done");
      expect(result.current.submittedInput?.title).toBe("Staff Engineer");
    });
  });

  describe("reset", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("returns to idle and clears submittedInput from the done state", () => {
      const { result } = renderHook(() => useJobMatchAnalysis());

      act(() => {
        result.current.start(makeStartArgs());
      });
      act(() => {
        vi.advanceTimersByTime(7500);
      });
      expect(result.current.status).toBe("done");

      act(() => {
        result.current.reset();
      });

      expect(result.current.status).toBe("idle");
      expect(result.current.submittedInput).toBeNull();
    });

    it("cancels the loading -> done timer when reset is called mid-loading", () => {
      const { result } = renderHook(() => useJobMatchAnalysis());

      act(() => {
        result.current.start(makeStartArgs());
      });
      act(() => {
        vi.advanceTimersByTime(700);
      });

      act(() => {
        result.current.reset();
      });

      // Past the original 7500ms deadline — status must stay idle, not flip to done.
      act(() => {
        vi.advanceTimersByTime(8000);
      });

      expect(result.current.status).toBe("idle");
    });

    it("supports a second start->reset cycle with no leftover state", () => {
      const { result } = renderHook(() => useJobMatchAnalysis());

      act(() => {
        result.current.start(makeStartArgs({ title: "First" }));
      });
      act(() => {
        result.current.reset();
      });

      act(() => {
        result.current.start(makeStartArgs({ title: "Second" }));
      });

      expect(result.current.status).toBe("loading");
      expect(result.current.submittedInput?.title).toBe("Second");
    });
  });

  describe("unmount cleanup", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("does not throw when unmounted mid-loading and timers fire afterwards", () => {
      const { result, unmount } = renderHook(() => useJobMatchAnalysis());

      act(() => {
        result.current.start(makeStartArgs());
      });

      expect(() => {
        unmount();
        vi.advanceTimersByTime(10000);
      }).not.toThrow();
    });
  });
});
