export interface Column {
  id: string;
  label: string;
  locked: boolean;
}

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
  verdictBullets: Signal[];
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
  matchVerdict?: string;
  contractType?: string;
  salary?: string;
  benefits?: string;
  jobUrl?: string;
  notes?: string;
  fromJobMatch?: boolean;
  fitScore?: number;
  jobMatch?: JobMatch;
  columnId: string;
  createdAt: string;
  updatedAt: string;
  stageHistory: { stage: string; date: string }[];
}

export type DragData =
  | { type: "column"; columnId: string }
  | { type: "card"; columnId: string };
