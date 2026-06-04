import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/hooks";
import { DECLINE_REASON_MAX } from "./helpers";

type DeclineReasonStepProps = {
  reason: string;
  onReasonChange: (v: string) => void;
  onBack: () => void;
  onConfirm: () => void;
};

export function DeclineReasonStep({
  reason,
  onReasonChange,
  onBack,
  onConfirm,
}: DeclineReasonStepProps) {
  const { t } = useT(["board", "common"]);
  const [showError, setShowError] = useState(false);

  const isEmpty = reason.trim() === "";
  const isOverLimit = reason.length > DECLINE_REASON_MAX;

  const handleConfirm = () => {
    if (isEmpty) {
      setShowError(true);
      return;
    }
    if (isOverLimit) return;
    onConfirm();
  };

  return (
    <div className="flex flex-col gap-3 mt-3">
      <div className="flex flex-col gap-1.5">
        <label className="text-xs text-secondary">
          {t("board:offerDialog.reasonLabel")}
        </label>
        <div
          className={cn(
            "bg-background border rounded-md min-h-[140px] flex flex-col overflow-hidden",
            isOverLimit
              ? "border-red-500"
              : "border-border focus-within:border-border-hover",
          )}
        >
          <Textarea
            value={reason}
            onChange={(e) => onReasonChange(e.target.value)}
            maxLength={DECLINE_REASON_MAX}
            placeholder={t("board:offerDialog.reasonPlaceholder")}
            className="min-h-[140px]"
          />
        </div>
      </div>
      <div className="border-t border-border pt-4 flex items-center justify-end gap-2 mt-2">
        {showError && isEmpty && (
          <p className="text-red-500 text-xs mr-auto">
            {t("board:offerDialog.reasonRequired")}
          </p>
        )}
        <Button variant="ghost" onClick={onBack}>
          {t("board:offerDialog.back")}
        </Button>
        <Button
          onClick={handleConfirm}
          disabled={isEmpty || isOverLimit}
          className="disabled:pointer-events-auto! disabled:cursor-not-allowed"
        >
          {t("common:buttons.confirm")}
        </Button>
      </div>
    </div>
  );
}
