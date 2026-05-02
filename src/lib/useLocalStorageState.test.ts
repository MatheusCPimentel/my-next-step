import { beforeEach, describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useLocalStorageState } from "@/lib/useLocalStorageState";

const KEY = "test.useLocalStorageState";

describe("useLocalStorageState", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("returns the initial value when nothing is stored", () => {
    const { result } = renderHook(() => useLocalStorageState(KEY, "fallback"));

    expect(result.current[0]).toBe("fallback");
  });

  it("writes the new value to localStorage when updated", () => {
    const { result } = renderHook(() => useLocalStorageState(KEY, 0));

    act(() => {
      result.current[1](42);
    });

    expect(result.current[0]).toBe(42);
    expect(localStorage.getItem(KEY)).toBe("42");
  });

  it("reads a pre-existing stored value on mount and ignores the initial", () => {
    localStorage.setItem(KEY, JSON.stringify({ hello: "world" }));

    const { result } = renderHook(() =>
      useLocalStorageState<{ hello: string }>(KEY, { hello: "initial" }),
    );

    expect(result.current[0]).toEqual({ hello: "world" });
  });

  it("supports the function-form setter", () => {
    const { result } = renderHook(() => useLocalStorageState(KEY, 1));

    act(() => {
      result.current[1]((prev) => prev + 10);
    });

    expect(result.current[0]).toBe(11);
    expect(localStorage.getItem(KEY)).toBe("11");
  });

  it("falls back to the initial value when stored JSON is corrupt", () => {
    localStorage.setItem(KEY, "{not-json");

    const { result } = renderHook(() => useLocalStorageState(KEY, "safe"));

    expect(result.current[0]).toBe("safe");
  });
});
