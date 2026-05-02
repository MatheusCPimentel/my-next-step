import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PipelineEditor } from "@/components/PipelineEditor";
import { useT } from "@/i18n/hooks";
import type { Job, PipelineStage } from "@/pages/Board/types";

interface PipelineSetupModalProps {
  job: Job | null;
  onConfirm: (
    pipeline: PipelineStage[],
    currentStageId: string | null,
  ) => void;
  onCancel: () => void;
}

export function PipelineSetupModal({
  job,
  onConfirm,
  onCancel,
}: PipelineSetupModalProps) {
  const { t } = useT(["common", "board"]);
  const [localPipeline, setLocalPipeline] = useState<PipelineStage[]>(
    job?.pipeline ?? [],
  );
  const [localCurrentStageId, setLocalCurrentStageId] = useState<string | null>(
    job?.currentStageId ?? null,
  );

  useEffect(() => {
    setLocalPipeline(job?.pipeline ?? []);
    setLocalCurrentStageId(job?.currentStageId ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job?.id]);

  const handleConfirm = () => {
    if (localPipeline.length === 0) return;
    onConfirm(localPipeline, localPipeline[0].id);
  };

  return (
    <Dialog
      open={job !== null}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-lg">
        {job && (
          <>
            <DialogHeader>
              <DialogTitle>
                {t("board:pipelineSetup.title", { company: job.company })}
              </DialogTitle>
              <DialogDescription>
                {t("board:pipelineSetup.description")}
              </DialogDescription>
            </DialogHeader>
            <div className="py-2">
              <PipelineEditor
                pipeline={localPipeline}
                currentStageId={localCurrentStageId}
                onChange={({ pipeline, currentStageId }) => {
                  setLocalPipeline(pipeline);
                  setLocalCurrentStageId(currentStageId);
                }}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={onCancel}>
                {t("buttons.cancel")}
              </Button>
              <Button
                onClick={handleConfirm}
                disabled={localPipeline.length === 0}
              >
                {t("board:pipelineSetup.confirm")}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
