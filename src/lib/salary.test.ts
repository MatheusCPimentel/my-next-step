import { describe, it, expect } from "vitest";
import {
  COMMON_CURRENCIES,
  formatSalary,
  getAllCurrencyCodes,
  getCurrencyName,
  getDefaultCurrency,
} from "./salary";
import type { Salary } from "@/pages/Board/types";

const fakeT = ((key: string, vars?: Record<string, unknown>) => {
  if (key === "common:salary.formatSingle")
    return `${vars?.amount} ${vars?.period}`;
  if (key === "common:salary.formatRange")
    return `${vars?.min} to ${vars?.max} ${vars?.period}`;
  if (key === "common:salary.periodSuffix.year") return "per year";
  if (key === "common:salary.periodSuffix.month") return "per month";
  if (key === "common:salary.periodSuffix.hour") return "per hour";
  return key;
}) as unknown as Parameters<typeof formatSalary>[2];

const makeSalary = (overrides: Partial<Salary> = {}): Salary => ({
  min: 120000,
  max: null,
  currency: "USD",
  period: "year",
  ...overrides,
});

const currency = (amount: number, code: string, lang: string) =>
  new Intl.NumberFormat(lang, {
    style: "currency",
    currency: code,
    maximumFractionDigits: 0,
  }).format(amount);

describe("getDefaultCurrency", () => {
  it("returns BRL for Portuguese", () => {
    expect(getDefaultCurrency("pt")).toBe("BRL");
  });

  it("returns USD for English", () => {
    expect(getDefaultCurrency("en")).toBe("USD");
  });

  it("returns USD for Spanish", () => {
    expect(getDefaultCurrency("es")).toBe("USD");
  });

  it("falls back to USD for any other language code", () => {
    expect(getDefaultCurrency("de")).toBe("USD");
  });
});

describe("getCurrencyName", () => {
  it("returns a localized display name for a known currency in a known locale", () => {
    expect(getCurrencyName("USD", "pt")).toMatch(/dólar/i);
  });

  it("falls back to the code itself for an unknown currency", () => {
    expect(getCurrencyName("XYZ", "en")).toBe("XYZ");
  });

  it("returns different localized names for the same code across languages", () => {
    const en = getCurrencyName("BRL", "en");
    const pt = getCurrencyName("BRL", "pt");
    expect(en).not.toBe(pt);
  });
});

describe("getAllCurrencyCodes", () => {
  it("returns a non-empty list of currency codes", () => {
    expect(getAllCurrencyCodes().length).toBeGreaterThan(0);
  });

  it("includes every common currency", () => {
    expect(getAllCurrencyCodes()).toEqual(
      expect.arrayContaining([...COMMON_CURRENCIES]),
    );
  });
});

describe("formatSalary", () => {
  it("formats a single value (max is null) with the year suffix", () => {
    const expected = `${currency(120000, "USD", "en")} per year`;
    expect(formatSalary(makeSalary(), "en", fakeT)).toBe(expected);
  });

  it("formats a min/max range with both numbers currency-formatted", () => {
    const salary = makeSalary({ min: 120000, max: 150000 });
    const expected = `${currency(120000, "USD", "en")} to ${currency(150000, "USD", "en")} per year`;
    expect(formatSalary(salary, "en", fakeT)).toBe(expected);
  });

  it("collapses to single-value formatting when min equals max", () => {
    const salary = makeSalary({ min: 100000, max: 100000 });
    const expected = `${currency(100000, "USD", "en")} per year`;
    expect(formatSalary(salary, "en", fakeT)).toBe(expected);
  });

  it("uses the month suffix when the period is month", () => {
    const salary = makeSalary({ period: "month" });
    expect(formatSalary(salary, "en", fakeT)).toContain("per month");
  });

  it("uses the hour suffix when the period is hour", () => {
    const salary = makeSalary({ period: "hour" });
    expect(formatSalary(salary, "en", fakeT)).toContain("per hour");
  });

  it("formats numbers using the requested locale", () => {
    const result = formatSalary(makeSalary(), "pt", fakeT);
    expect(result).toMatch(/US\$/);
  });
});
