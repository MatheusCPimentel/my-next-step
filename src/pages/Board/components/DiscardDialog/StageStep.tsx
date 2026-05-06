import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/hooks";
import type { PipelineStage } from "@/pages/Board/types";

type StageStepProps = {
  pipelineStages: PipelineStage[];
  stageId: string | null;
  onStageIdChange: (id: string) => void;
  onBack: () => void;
  onContinue: () => void;
  onContinueWithoutStage: () => void;
};

export function StageStep({
  pipelineStages,
  stageId,
  onStageIdChange,
  onBack,
  onContinue,
  onContinueWithoutStage,
}: StageStepProps) {
  const { t } = useT("board");

  return (
    <div className="flex flex-col gap-2 mt-2">
      {pipelineStages.length === 0 ? (
        <>
          <p className="text-xs text-muted">
            {t("board:discardDialog.noStages")}
          </p>
          <div className="border-t border-border pt-4 flex justify-end gap-2 mt-2">
            <Button variant="ghost" onClick={onBack}>
              {t("board:discardDialog.back")}
            </Button>
            <Button onClick={onContinueWithoutStage}>
              {t("board:discardDialog.noStagesContinue")}
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-col gap-2 mt-3">
            {pipelineStages.map((stage) => {
              const isSelected = stage.id === stageId;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => onStageIdChange(stage.id)}
                  className={`flex items-center gap-3 rounded-md border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "border-purple/50"
                      : "border-border hover:border-border-hover"
                  }`}
                >
                  {isSelected ? (
                    <span className="w-4 h-4 rounded-full bg-purple flex items-center justify-center shrink-0">
                      <Check size={10} className="text-primary" />
                    </span>
                  ) : (
                    <span className="w-4 h-4 rounded-full border-[1.5px] border-muted shrink-0" />
                  )}
                  <span
                    className={`text-sm ${
                      isSelected ? "text-primary" : "text-muted"
                    }`}
                  >
                    {stage.name}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="border-t border-border pt-4 flex justify-end gap-2 mt-2">
            <Button variant="ghost" onClick={onBack}>
              {t("board:discardDialog.back")}
            </Button>
            <Button onClick={onContinue} disabled={!stageId}>
              {t("board:discardDialog.stageContinue")}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
