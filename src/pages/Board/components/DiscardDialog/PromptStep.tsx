import { AlertCircle, XCircle } from "lucide-react";
import { useT } from "@/i18n/hooks";

type PromptStepProps = {
  onDiscard: () => void;
  onMarkAsRejected: () => void;
};

export function PromptStep({ onDiscard, onMarkAsRejected }: PromptStepProps) {
  const { t } = useT("board");

  return (
    <div className="flex flex-col gap-2.5 mt-3">
      <button
        type="button"
        onClick={onDiscard}
        className="flex items-center gap-3.5 rounded-md border border-border hover:border-border-hover bg-transparent px-4 py-3.5 text-left transition-colors cursor-pointer"
      >
        <span className="w-8 h-8 rounded-full bg-overlay flex items-center justify-center shrink-0">
          <XCircle size={16} className="text-muted" />
        </span>
        <span className="flex flex-col gap-0.5 min-w-0">
          <span className="text-sm font-medium text-primary">
            {t("board:discardDialog.discardOption.title")}
          </span>
          <span className="text-xs text-muted">
            {t("board:discardDialog.discardOption.description")}
          </span>
        </span>
      </button>
      <button
        type="button"
        onClick={onMarkAsRejected}
        className="flex items-center gap-3.5 rounded-md border border-amber/30 hover:border-amber/50 bg-transparent px-4 py-3.5 text-left transition-colors cursor-pointer"
      >
        <span className="w-8 h-8 rounded-full bg-amber/10 flex items-center justify-center shrink-0">
          <AlertCircle size={16} className="text-amber" />
        </span>
        <span className="flex flex-col gap-0.5 min-w-0">
          <span className="text-sm font-medium text-primary">
            {t("board:discardDialog.rejectedOption.title")}
          </span>
          <span className="text-xs text-muted">
            {t("board:discardDialog.rejectedOption.description")}
          </span>
        </span>
      </button>
    </div>
  );
}
