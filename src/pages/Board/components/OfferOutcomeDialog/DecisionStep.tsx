import { CheckCircle2, XCircle } from "lucide-react";
import { useT } from "@/i18n/hooks";

type DecisionStepProps = {
  onAccept: () => void;
  onDecline: () => void;
};

export function DecisionStep({ onAccept, onDecline }: DecisionStepProps) {
  const { t } = useT("board");

  return (
    <div className="flex flex-col gap-2.5 mt-3">
      <button
        type="button"
        onClick={onAccept}
        className="flex items-center gap-3.5 rounded-md border border-teal/30 hover:border-teal/50 bg-transparent px-4 py-3.5 text-left transition-colors cursor-pointer"
      >
        <span className="w-8 h-8 rounded-full bg-teal/10 flex items-center justify-center shrink-0">
          <CheckCircle2 size={16} className="text-teal" />
        </span>
        <span className="flex flex-col gap-0.5 min-w-0">
          <span className="text-sm font-medium text-primary">
            {t("board:offerDialog.acceptedOption.title")}
          </span>
          <span className="text-xs text-muted">
            {t("board:offerDialog.acceptedOption.description")}
          </span>
        </span>
      </button>
      <button
        type="button"
        onClick={onDecline}
        className="flex items-center gap-3.5 rounded-md border border-border hover:border-border-hover bg-transparent px-4 py-3.5 text-left transition-colors cursor-pointer"
      >
        <span className="w-8 h-8 rounded-full bg-overlay flex items-center justify-center shrink-0">
          <XCircle size={16} className="text-muted" />
        </span>
        <span className="flex flex-col gap-0.5 min-w-0">
          <span className="text-sm font-medium text-primary">
            {t("board:offerDialog.declinedOption.title")}
          </span>
          <span className="text-xs text-muted">
            {t("board:offerDialog.declinedOption.description")}
          </span>
        </span>
      </button>
    </div>
  );
}
