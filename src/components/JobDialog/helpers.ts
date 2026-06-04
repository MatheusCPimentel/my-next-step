import { z } from "zod";
import type { useT } from "@/i18n/hooks";
import type { Job, SignalType, Skill } from "@/pages/Board/types";

const SALARY_PERIOD_VALUES = ["hour", "month", "year"] as const;

export type Mode = "create" | "view" | "edit";

export type ViewState = "job" | "myFit" | "pipeline";

export type JobDialogInitialView = ViewState;

export const DESCRIPTION_MAX = 8000;
export const NOTES_MAX = 2000;
export const BENEFITS_MAX = 1000;
export const SKILL_PREVIEW_LIMIT = 5;

export const skillSchema = z.object({
  name: z.string(),
  variant: z.enum(["neutral", "success", "warning", "danger"]),
});

export const pipelineStageSchema = z.object({
  id: z.string(),
  name: z.string(),
  completedAt: z.string().optional(),
});

export type Translate = ReturnType<typeof useT>["t"];

export function makeSalarySchema(t: Translate) {
  return z
    .object({
      min: z.number().positive(t("jobDialog.errors.salaryMinPositive")),
      max: z.number().nullable(),
      currency: z.string().min(1),
      period: z.enum(SALARY_PERIOD_VALUES),
    })
    .superRefine((data, ctx) => {
      if (data.max !== null && data.max < data.min) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["max"],
          message: t("jobDialog.errors.salaryMaxGreaterThanMin"),
        });
      }
    });
}

export function makeJobSchema(t: Translate) {
  return z.object({
    company: z.string().min(1, t("jobDialog.errors.companyRequired")),
    title: z.string().min(1, t("jobDialog.errors.titleRequired")),
    description: z
      .string()
      .min(1, t("jobDialog.errors.descriptionRequired"))
      .max(
        DESCRIPTION_MAX,
        t("jobDialog.errors.descriptionMax", { max: DESCRIPTION_MAX }),
      ),
    requiredSkills: z
      .array(skillSchema)
      .min(1, t("jobDialog.errors.requiredSkillsMin")),
    niceToHaveSkills: z.array(skillSchema),
    matchVerdict: z.string().optional(),
    contractType: z.string().optional(),
    salary: makeSalarySchema(t).optional(),
    benefits: z
      .string()
      .max(
        BENEFITS_MAX,
        t("jobDialog.errors.benefitsMax", { max: BENEFITS_MAX }),
      )
      .optional(),
    jobUrl: z.string().optional(),
    notes: z
      .string()
      .max(NOTES_MAX, t("jobDialog.errors.notesMax", { max: NOTES_MAX }))
      .optional(),
    pipeline: z.array(pipelineStageSchema),
    currentStageId: z.string().nullable(),
  });
}

export type FormValues = z.infer<ReturnType<typeof makeJobSchema>>;

export function toNeutralSkills(skills: Skill[] | undefined): Skill[] {
  return (skills ?? []).map((s) => ({ ...s, variant: "neutral" }));
}

export function defaultsFromJob(job?: Job): FormValues {
  return {
    company: job?.company ?? "",
    title: job?.title ?? "",
    description: job?.description ?? "",
    requiredSkills: toNeutralSkills(job?.requiredSkills),
    niceToHaveSkills: toNeutralSkills(job?.niceToHaveSkills),
    matchVerdict: job?.matchVerdict ?? "",
    contractType: job?.contractType ?? "",
    salary: job?.salary,
    benefits: job?.benefits ?? "",
    jobUrl: job?.jobUrl ?? "",
    notes: job?.notes ?? "",
    pipeline: job?.pipeline ?? [],
    currentStageId: job?.currentStageId ?? null,
  };
}

export function fitTone(score: number): {
  text: string;
  bar: string;
} {
  if (score >= 70) {
    return { text: "text-teal", bar: "bg-teal" };
  }
  if (score >= 40) {
    return { text: "text-amber", bar: "bg-amber" };
  }
  return { text: "text-coral", bar: "bg-coral" };
}

export const SIGNAL_DOT_CLASS: Record<SignalType, string> = {
  positive: "bg-teal",
  warning: "bg-amber",
  negative: "bg-coral",
};
