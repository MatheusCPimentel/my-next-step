import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useT } from "@/i18n/hooks";
import type { Job, JobOutcome } from "@/pages/Board/types";
import { initialStageId, type Step } from "./helpers";
import { PromptStep } from "./PromptStep";
import { StageStep } from "./StageStep";
import { DebriefStep } from "./DebriefStep";

export type { InterviewQuestion } from "./helpers";

interface DiscardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  job: Job | null;
  onConfirm: (outcome: JobOutcome) => void;
}

export function DiscardDialog({
  open,
  onOpenChange,
  job,
  onConfirm,
}: DiscardDialogProps) {
  const { t } = useT("board");
  const [step, setStep] = useState<Step>("prompt");
  const [stageId, setStageId] = useState<string | null>(() =>
    initialStageId(job),
  );
  const [debriefVisited, setDebriefVisited] = useState(false);

  useEffect(() => {
    setStep("prompt");
    setStageId(initialStageId(job));
    setDebriefVisited(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job?.id]);

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
  };

  const resolvedStageName =
    stageId && job
      ? (job.pipeline.find((s) => s.id === stageId)?.name ?? null)
      : null;

  const handlePromptDiscard = () => {
    onConfirm({
      kind: "discarded",
      stageId: initialStageId(job),
      at: new Date().toISOString(),
    });
  };

  const handlePromptMarkAsRejected = () => {
    setStep("stage");
  };

  const company = job?.company ?? "";

  const title =
    step === "prompt"
      ? t("board:discardDialog.chooseTitle", { company })
      : step === "stage"
        ? t("board:discardDialog.stageTitle")
        : t("board:discardDialog.debriefTitle");

  const description =
    step === "prompt"
      ? t("board:discardDialog.chooseDescription")
      : step === "stage"
        ? t("board:discardDialog.stageDescription")
        : t("board:discardDialog.debriefDescription");

  const pipelineStages = job?.pipeline ?? [];

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="p-6">
        {job && (
          <>
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              {description && (
                <DialogDescription>{description}</DialogDescription>
              )}
            </DialogHeader>

            {step === "prompt" && (
              <PromptStep
                onDiscard={handlePromptDiscard}
                onMarkAsRejected={handlePromptMarkAsRejected}
              />
            )}
            {step === "stage" && (
              <StageStep
                pipelineStages={pipelineStages}
                stageId={stageId}
                onStageIdChange={setStageId}
                onBack={() => setStep("prompt")}
                onContinue={() => {
                  setDebriefVisited(true);
                  setStep("debrief");
                }}
                onContinueWithoutStage={() => {
                  setStageId(null);
                  setDebriefVisited(true);
                  setStep("debrief");
                }}
              />
            )}
            {debriefVisited && (
              <div hidden={step !== "debrief"}>
                <DebriefStep
                  stageId={stageId}
                  resolvedStageName={resolvedStageName}
                  onBack={() =>
                    setStep(pipelineStages.length > 0 ? "stage" : "prompt")
                  }
                  onConfirm={onConfirm}
                />
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
