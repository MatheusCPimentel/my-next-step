import { describe, expect, it } from "vitest";
import {
  composeIsoFromLocal,
  extractLocalParts,
  getUserTimezone,
  hasExplicitTime,
} from "./timezone";

describe("getUserTimezone", () => {
  it("returns a non-empty string", () => {
    const tz = getUserTimezone();
    expect(typeof tz).toBe("string");
    expect(tz.length).toBeGreaterThan(0);
  });
});

describe("hasExplicitTime", () => {
  it("returns false for the noon-UTC sentinel", () => {
    expect(hasExplicitTime("2026-05-21T12:00:00.000Z")).toBe(false);
  });

  it("returns true for an ISO with a real time component", () => {
    expect(hasExplicitTime("2026-05-21T14:30:00.000Z")).toBe(true);
  });

  it("returns false for an empty string", () => {
    expect(hasExplicitTime("")).toBe(false);
  });
});

describe("composeIsoFromLocal", () => {
  it("returns the noon-UTC sentinel when hour and minute are null", () => {
    expect(composeIsoFromLocal("2026-05-21", null, null)).toBe(
      "2026-05-21T12:00:00.000Z",
    );
  });

  it("converts a local Sao Paulo wall-clock time to UTC", () => {
    expect(composeIsoFromLocal("2026-05-21", 14, 30, "America/Sao_Paulo")).toBe(
      "2026-05-21T17:30:00.000Z",
    );
  });

  it("treats a UTC local time as identical UTC", () => {
    expect(composeIsoFromLocal("2026-05-21", 14, 30, "UTC")).toBe(
      "2026-05-21T14:30:00.000Z",
    );
  });
});

describe("extractLocalParts", () => {
  it("round-trips a Sao Paulo local time through compose + extract", () => {
    const iso = composeIsoFromLocal("2026-05-21", 9, 5, "America/Sao_Paulo");
    expect(extractLocalParts(iso, "America/Sao_Paulo")).toEqual({
      ymd: "2026-05-21",
      hour: 9,
      minute: 5,
    });
  });

  it("returns null hour and minute for the noon-UTC sentinel", () => {
    expect(extractLocalParts("2026-05-21T12:00:00.000Z", "UTC")).toEqual({
      ymd: "2026-05-21",
      hour: null,
      minute: null,
    });
  });

  it("converts a UTC ISO to Sao Paulo local wall-clock", () => {
    expect(extractLocalParts("2026-05-21T14:30:00.000Z", "America/Sao_Paulo")).toEqual({
      ymd: "2026-05-21",
      hour: 11,
      minute: 30,
    });
  });
});
