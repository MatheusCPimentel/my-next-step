import type { Job } from "@/pages/Board/types";

export const NO_CATEGORY = "__none__";
export const MAX_QUESTIONS = 10;

export type InterviewQuestion = {
  question: string;
  answer: string;
  categoryId?: string;
};

export type DiscardOutcome =
  | { kind: "removed" }
  | {
      kind: "rejected";
      stageId: string | null;
      sentToLevelUp: boolean;
      questions: {
        categoryId: string | null;
        stageId: string | null;
        stageName: string | null;
        question: string;
        answer: string;
      }[];
    };

export type Step = "prompt" | "stage" | "debrief";

export const initialStageId = (job: Job | null): string | null => {
  if (!job || job.status === "applied") return null;
  return job.currentStageId ?? null;
};
