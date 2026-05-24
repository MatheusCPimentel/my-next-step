import { describe, it, expect } from "vitest";
import { makeJobSchema, type FormValues } from "./helpers";
import type { Salary } from "@/pages/Board/types";

type SalaryOverrides = Partial<Salary>;

const fakeT = ((key: string, vars?: Record<string, unknown>) => {
  if (vars && typeof vars === "object") {
    let out = key;
    for (const [k, v] of Object.entries(vars)) {
      out = out.replace(`{{${k}}}`, String(v));
    }
    return out;
  }
  return key;
}) as unknown as Parameters<typeof makeJobSchema>[0];

const schema = makeJobSchema(fakeT);

const makeValidFormValues = (
  overrides: Partial<FormValues> = {},
): FormValues => ({
  company: "Acme",
  title: "Senior Engineer",
  description: "Build great products.",
  requiredSkills: [{ name: "React", variant: "neutral" }],
  niceToHaveSkills: [],
  matchVerdict: "",
  contractType: "",
  salary: undefined,
  benefits: "",
  jobUrl: "",
  notes: "",
  pipeline: [],
  currentStageId: null,
  ...overrides,
});

const makeSalary = (overrides: SalaryOverrides = {}): Salary => ({
  min: 100,
  max: null,
  currency: "USD",
  period: "year",
  ...overrides,
});

describe("makeJobSchema → salary", () => {
  it("parses successfully when salary is omitted", () => {
    const result = schema.safeParse(makeValidFormValues({ salary: undefined }));

    expect(result.success).toBe(true);
  });

  it("parses successfully for a valid single-value salary (max is null)", () => {
    const salary = makeSalary({ min: 100, max: null });

    const result = schema.safeParse(makeValidFormValues({ salary }));

    expect(result.success).toBe(true);
  });

  it("parses successfully for a valid range salary (max > min)", () => {
    const salary = makeSalary({ min: 100, max: 200 });

    const result = schema.safeParse(makeValidFormValues({ salary }));

    expect(result.success).toBe(true);
  });

  it("parses successfully when max equals min (the >= boundary case)", () => {
    const salary = makeSalary({ min: 150, max: 150 });

    const result = schema.safeParse(makeValidFormValues({ salary }));

    expect(result.success).toBe(true);
  });

  it("fails with salaryMinPositive at path ['salary','min'] when min is 0", () => {
    const salary = makeSalary({ min: 0 });

    const result = schema.safeParse(makeValidFormValues({ salary }));

    expect(result.success).toBe(false);
    if (result.success) return;
    const issue = result.error.issues.find(
      (i) => i.message === "jobDialog.errors.salaryMinPositive",
    );
    expect(issue).toBeDefined();
    expect(issue?.path).toEqual(["salary", "min"]);
  });

  it("fails with salaryMinPositive when min is negative", () => {
    const salary = makeSalary({ min: -10 });

    const result = schema.safeParse(makeValidFormValues({ salary }));

    expect(result.success).toBe(false);
    if (result.success) return;
    const issue = result.error.issues.find(
      (i) => i.message === "jobDialog.errors.salaryMinPositive",
    );
    expect(issue).toBeDefined();
    expect(issue?.path).toEqual(["salary", "min"]);
  });

  it("fails with salaryMaxGreaterThanMin at path ['salary','max'] when max is less than min", () => {
    const salary = makeSalary({ min: 200, max: 100 });

    const result = schema.safeParse(makeValidFormValues({ salary }));

    expect(result.success).toBe(false);
    if (result.success) return;
    const issue = result.error.issues.find(
      (i) => i.message === "jobDialog.errors.salaryMaxGreaterThanMin",
    );
    expect(issue).toBeDefined();
    expect(issue?.path).toEqual(["salary", "max"]);
  });

  it("fails when period is not one of 'hour' | 'month' | 'year'", () => {
    const salary = {
      ...makeSalary(),
      period: "weekly",
    } as unknown as Salary;

    const result = schema.safeParse(makeValidFormValues({ salary }));

    expect(result.success).toBe(false);
    if (result.success) return;
    const periodIssue = result.error.issues.find((i) =>
      i.path.join(".") === "salary.period",
    );
    expect(periodIssue).toBeDefined();
  });
});
