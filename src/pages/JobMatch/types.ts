import { z } from "zod";
import type { useT } from "@/i18n/hooks";

type Translate = ReturnType<typeof useT>["t"];

export function makeJobMatchSchema(t: Translate) {
  return z.object({
    title: z.string().min(1, t("jobMatch:validation.titleRequired")),
    description: z
      .string()
      .min(1, t("jobMatch:validation.descriptionRequired"))
      .max(8000, t("jobMatch:validation.descriptionMax")),
    additionalContext: z
      .string()
      .max(1000, t("jobMatch:validation.additionalContextMax"))
      .optional(),
  });
}

export type FormValues = z.infer<ReturnType<typeof makeJobMatchSchema>>;
