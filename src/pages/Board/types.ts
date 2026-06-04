export type JobStatus = "applied" | "interviewing" | "offer";

export type PipelineStage = {
  id: string;
  name: string;
  startedAt?: string;
  completedAt?: string;
  notes?: string;
};

export type JobOutcome =
  | { kind: "discarded"; stageId: string | null; at: string }
  | {
      kind: "rejected";
      stageId: string | null;
      at: string;
      sentToLevelUp: boolean;
      questions: {
        categoryId: string | null;
        stageId: string | null;
        stageName: string | null;
        question: string;
        answer: string;
      }[];
    }
  | {
      kind: "offer";
      at: string;
      decision:
        | { type: "accepted" }
        | { type: "declined"; reason: string };
    };

export const BOARD_COLUMNS: { status: JobStatus; labelKey: string }[] = [
  { status: "applied", labelKey: "board:status.applied" },
  { status: "interviewing", labelKey: "board:status.interviewing" },
  { status: "offer", labelKey: "board:status.offer" },
];

export type SkillVariant = "neutral" | "success" | "warning" | "danger";

export interface Skill {
  name: string;
  variant: SkillVariant;
}

export type SignalType = "positive" | "warning" | "negative";

export interface Signal {
  text: string;
  type: SignalType;
}

export interface SkillBreakdown {
  name: string;
  score: number;
  required: boolean;
}

export interface JobMatch {
  fitScore: number;
  opportunityScore: number;
  environmentScore: number;
  verdict: string;
  environmentBullets: Signal[];
  skillBreakdown: SkillBreakdown[];
}

export type SalaryPeriod = "hour" | "month" | "year";

export interface Salary {
  min: number;
  max: number | null;
  currency: string;
  period: SalaryPeriod;
}

export interface Job {
  id: string;
  company: string;
  title: string;
  description: string;
  requiredSkills: Skill[];
  niceToHaveSkills: Skill[];
  status: JobStatus;
  pipeline: PipelineStage[];
  currentStageId: string | null;
  outcome?: JobOutcome;
  matchVerdict?: string;
  contractType?: string;
  salary?: Salary;
  benefits?: string;
  jobUrl?: string;
  notes?: string;
  fromJobMatch?: boolean;
  fitScore?: number;
  jobMatch?: JobMatch;
  createdAt: string;
  updatedAt: string;
}

export type DragData =
  | { type: "card"; status: JobStatus }
  | { type: "column"; status: JobStatus };
