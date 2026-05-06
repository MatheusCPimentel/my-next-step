import type { useT } from "@/i18n/hooks";
import type { PipelineStage } from "@/pages/Board/types";

export type StageState = "passed" | "current" | "upcoming";

export type TFunction = ReturnType<typeof useT>["t"];

export const LABEL_CLASS = "text-[11px] uppercase tracking-wide font-bold";
export const STEPPER_LABEL_CLASS =
  "text-[10px] md:text-[11px] uppercase tracking-wide font-bold";
export const NOTES_MAX = 500;

export function isValidStageOrder(
  pipeline: PipelineStage[],
  currentStageId: string | null,
): boolean {
  let phase: "passed" | "after-current" = "passed";
  for (const stage of pipeline) {
    const isPassed = Boolean(stage.completedAt);
    const isCurrent = !isPassed && stage.id === currentStageId;
    if (phase === "passed") {
      if (isPassed) continue;
      phase = "after-current";
      continue;
    }
    if (isPassed) return false;
    if (isCurrent) return false;
  }
  return true;
}

export function deriveState(
  stage: PipelineStage,
  currentStageId: string | null,
): StageState {
  if (stage.completedAt) return "passed";
  if (stage.id === currentStageId) return "current";
  return "upcoming";
}

export function computeInitialSelection(
  pipeline: PipelineStage[],
  currentStageId: string | null,
): string | null {
  if (currentStageId && pipeline.some((s) => s.id === currentStageId)) {
    return currentStageId;
  }
  return pipeline[0]?.id ?? null;
}

export function connectorClassH(from: StageState, to: StageState) {
  if (from === "passed" && to === "passed") return "bg-purple";
  if (from === "passed" && to === "current")
    return "bg-gradient-to-r from-purple via-purple to-border";
  return "bg-border";
}
