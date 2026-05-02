export type JobStatus = "applied" | "interviewing" | "offer";

export type PipelineStage = {
  id: string;
  name: string;
  completedAt?: string;
};

export type Rejection = {
  stageId: string | null;
  rejectedAt: string;
  sentToLevelUp: boolean;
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
  rejection?: Rejection;
  matchVerdict?: string;
  contractType?: string;
  salary?: string;
  benefits?: string;
  jobUrl?: string;
  notes?: string;
  fromJobMatch?: boolean;
  fitScore?: number;
  jobMatch?: JobMatch;
  createdAt: string;
  updatedAt: string;
  // TODO: removed in Session 2 once JobDialog is rebuilt as Pipeline editor
  stageHistory?: { stage: string; date: string }[];
}

export type DragData =
  | { type: "card"; status: JobStatus }
  | { type: "column"; status: JobStatus };
