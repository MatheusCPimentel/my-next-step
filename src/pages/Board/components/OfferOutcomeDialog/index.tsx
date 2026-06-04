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
import { type Step } from "./helpers";
import { DecisionStep } from "./DecisionStep";
import { DeclineReasonStep } from "./DeclineReasonStep";

interface OfferOutcomeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  job: Job | null;
  onConfirm: (outcome: JobOutcome) => void;
}

export function OfferOutcomeDialog({
  open,
  onOpenChange,
  job,
  onConfirm,
}: OfferOutcomeDialogProps) {
  const { t } = useT("board");
  const [step, setStep] = useState<Step>("decision");
  const [reason, setReason] = useState("");
  const [reasonVisited, setReasonVisited] = useState(false);

  useEffect(() => {
    setStep("decision");
    setReason("");
    setReasonVisited(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job?.id]);

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
  };

  const handleAccept = () => {
    onConfirm({
      kind: "offer",
      at: new Date().toISOString(),
      decision: { type: "accepted" },
    });
  };

  const handleDecline = () => {
    setReasonVisited(true);
    setStep("reason");
  };

  const handleDeclineConfirm = () => {
    onConfirm({
      kind: "offer",
      at: new Date().toISOString(),
      decision: { type: "declined", reason: reason.trim() },
    });
  };

  const company = job?.company ?? "";

  const title =
    step === "decision"
      ? t("board:offerDialog.chooseTitle", { company })
      : t("board:offerDialog.reasonTitle");

  const description =
    step === "decision"
      ? t("board:offerDialog.chooseDescription")
      : t("board:offerDialog.reasonDescription");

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

            {step === "decision" && (
              <DecisionStep
                onAccept={handleAccept}
                onDecline={handleDecline}
              />
            )}
            {reasonVisited && (
              <div hidden={step !== "reason"}>
                <DeclineReasonStep
                  reason={reason}
                  onReasonChange={setReason}
                  onBack={() => setStep("decision")}
                  onConfirm={handleDeclineConfirm}
                />
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
