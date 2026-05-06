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

const makeStartArgs = (overrides: Partial<Parameters<ReturnType<typeof useJobMatchAnalysis>["start"]>[0]> = {}) => ({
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

  describe("loading message rotation", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("starts at index 0 with the first message on idle", () => {
      const { result } = renderHook(() => useJobMatchAnalysis());

      expect(result.current.loadingMessageIndex).toBe(0);
      expect(result.current.loadingMessage).toBe(
        "Reading job description...",
      );
    });

    it("advances the loading message index every 600ms while loading", () => {
      const { result } = renderHook(() => useJobMatchAnalysis());

      act(() => {
        result.current.start(makeStartArgs());
      });

      act(() => {
        vi.advanceTimersByTime(600);
      });
      expect(result.current.loadingMessageIndex).toBe(1);

      act(() => {
        vi.advanceTimersByTime(600);
      });
      expect(result.current.loadingMessageIndex).toBe(2);
    });

    it("wraps the index back to 0 after the last message", () => {
      const { result } = renderHook(() => useJobMatchAnalysis());

      act(() => {
        result.current.start(makeStartArgs());
      });

      // 5 messages — advance 5 ticks of 600ms to wrap around back to 0.
      act(() => {
        vi.advanceTimersByTime(600 * 5);
      });

      expect(result.current.loadingMessageIndex).toBe(0);
      expect(result.current.loadingMessage).toBe(
        "Reading job description...",
      );
    });
  });

  describe("loading -> done timer", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("transitions to done after exactly 1500ms", () => {
      const { result } = renderHook(() => useJobMatchAnalysis());

      act(() => {
        result.current.start(makeStartArgs());
      });

      act(() => {
        vi.advanceTimersByTime(1499);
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
        vi.advanceTimersByTime(1500);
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
        vi.advanceTimersByTime(1500);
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

      // Past the original 1500ms deadline — status must stay idle, not flip to done.
      act(() => {
        vi.advanceTimersByTime(2000);
      });

      expect(result.current.status).toBe("idle");
    });

    it("resets loadingMessageIndex to 0 when leaving the loading state via reset", () => {
      const { result } = renderHook(() => useJobMatchAnalysis());

      act(() => {
        result.current.start(makeStartArgs());
      });
      act(() => {
        vi.advanceTimersByTime(600 * 2);
      });
      expect(result.current.loadingMessageIndex).toBe(2);

      act(() => {
        result.current.reset();
      });

      expect(result.current.loadingMessageIndex).toBe(0);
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
      expect(result.current.loadingMessageIndex).toBe(0);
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
        vi.advanceTimersByTime(5000);
      }).not.toThrow();
    });
  });
});
