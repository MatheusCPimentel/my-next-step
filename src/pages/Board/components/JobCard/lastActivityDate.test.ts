import { describe, expect, it } from "vitest";
import { differenceInDays, subDays } from "date-fns";
import { computeLastActivityDate } from "@/pages/Board/components/JobCard/lastActivityDate";
import type { Job } from "@/pages/Board/types";

const daysAgo = (days: number): string => subDays(new Date(), days).toISOString();

const makeJob = (overrides: Partial<Job> = {}): Job => ({
  id: "job-1",
  company: "Acme",
  title: "Frontend Engineer",
  description: "",
  requiredSkills: [],
  niceToHaveSkills: [],
  status: "applied",
  pipeline: [],
  currentStageId: null,
  createdAt: daysAgo(30),
  updatedAt: daysAgo(30),
  fromJobMatch: false,
  ...overrides,
});

describe("computeLastActivityDate", () => {
  it("returns the current stage's startedAt when interviewing and current stage has startedAt 10 days ago", () => {
    const startedAt = daysAgo(10);
    const job = makeJob({
      status: "interviewing",
      pipeline: [
        { id: "s1", name: "Recruiter", completedAt: daysAgo(20) },
        { id: "s2", name: "Coding", startedAt },
      ],
      currentStageId: "s2",
    });

    const result = computeLastActivityDate(job);

    expect(result).toBe(startedAt);
    expect(differenceInDays(new Date(), new Date(result))).toBeGreaterThanOrEqual(7);
  });

  it("returns the most recent passed completedAt when interviewing and current stage has no startedAt", () => {
    const recentCompleted = daysAgo(2);
    const job = makeJob({
      status: "interviewing",
      pipeline: [
        { id: "s1", name: "Recruiter", completedAt: daysAgo(20) },
        { id: "s2", name: "Coding", completedAt: recentCompleted },
        { id: "s3", name: "System design" },
      ],
      currentStageId: "s3",
    });

    const result = computeLastActivityDate(job);

    expect(result).toBe(recentCompleted);
    expect(differenceInDays(new Date(), new Date(result))).toBeLessThan(7);
  });

  it("falls back to createdAt when interviewing with no passed stages and no startedAt", () => {
    const createdAt = daysAgo(10);
    const job = makeJob({
      status: "interviewing",
      pipeline: [
        { id: "s1", name: "Recruiter" },
        { id: "s2", name: "Coding" },
      ],
      currentStageId: "s1",
      createdAt,
    });

    const result = computeLastActivityDate(job);

    expect(result).toBe(createdAt);
    expect(differenceInDays(new Date(), new Date(result))).toBeGreaterThanOrEqual(7);
  });

  it("returns createdAt when applied", () => {
    const createdAt = daysAgo(10);
    const job = makeJob({
      status: "applied",
      pipeline: [],
      currentStageId: null,
      createdAt,
    });

    const result = computeLastActivityDate(job);

    expect(result).toBe(createdAt);
    expect(differenceInDays(new Date(), new Date(result))).toBeGreaterThanOrEqual(7);
  });

  it("returns the latest completedAt when offer and currentStageId is null", () => {
    const latestCompleted = daysAgo(8);
    const job = makeJob({
      status: "offer",
      pipeline: [
        { id: "s1", name: "Apply", completedAt: daysAgo(40) },
        { id: "s2", name: "Technical", completedAt: daysAgo(20) },
        { id: "s3", name: "Behavioral", completedAt: latestCompleted },
      ],
      currentStageId: null,
    });

    const result = computeLastActivityDate(job);

    expect(result).toBe(latestCompleted);
    expect(differenceInDays(new Date(), new Date(result))).toBeGreaterThanOrEqual(7);
  });

  it("picks the latest completedAt when multiple passed stages exist out of order", () => {
    const latest = daysAgo(3);
    const job = makeJob({
      status: "interviewing",
      pipeline: [
        { id: "s1", name: "A", completedAt: daysAgo(15) },
        { id: "s2", name: "B", completedAt: latest },
        { id: "s3", name: "C", completedAt: daysAgo(9) },
        { id: "s4", name: "D" },
      ],
      currentStageId: "s4",
    });

    const result = computeLastActivityDate(job);

    expect(result).toBe(latest);
  });
});
