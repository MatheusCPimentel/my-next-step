import type { Job } from "@/pages/Board/types";

export function computeLastActivityDate(job: Job): string {
  if (job.status === "interviewing" || job.status === "offer") {
    const currentStage =
      job.currentStageId != null
        ? job.pipeline.find((s) => s.id === job.currentStageId)
        : undefined;

    if (currentStage?.startedAt) {
      return currentStage.startedAt;
    }

    const latestCompletedAt = job.pipeline.reduce<string | null>(
      (max, stage) => {
        if (!stage.completedAt) return max;
        if (!max) return stage.completedAt;
        return new Date(stage.completedAt).getTime() > new Date(max).getTime()
          ? stage.completedAt
          : max;
      },
      null,
    );

    if (latestCompletedAt) {
      return latestCompletedAt;
    }

    return job.createdAt;
  }

  return job.createdAt;
}
