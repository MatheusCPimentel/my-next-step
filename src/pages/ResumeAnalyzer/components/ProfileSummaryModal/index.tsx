import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useT } from "@/i18n/hooks";

const ADJUST_MAX = 500;

interface ProfileSummaryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  summary: string;
  adjustedSummary: string;
  onSave: () => void;
  onSummaryChange: (next: string) => void;
}

export function ProfileSummaryModal({
  open,
  onOpenChange,
  summary,
  adjustedSummary,
  onSave,
  onSummaryChange,
}: ProfileSummaryModalProps) {
  const { t } = useT(["resumeAnalyzer", "common"]);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustText, setAdjustText] = useState("");
  const [reEvaluating, setReEvaluating] = useState(false);

  useEffect(() => {
    if (open) return;
    setAdjustOpen(false);
    setAdjustText("");
    setReEvaluating(false);
  }, [open]);

  useEffect(() => {
    if (!reEvaluating) return;
    const id = setTimeout(() => {
      onSummaryChange(adjustedSummary);
      setReEvaluating(false);
      setAdjustOpen(false);
      setAdjustText("");
      toast.success(t("toasts.profileUpdated"));
      // TODO(backend): on re-evaluate failure call toast.error(t("toasts.couldNotReEvaluate"))
    }, 1500);
    return () => clearTimeout(id);
  }, [reEvaluating, adjustedSummary, onSummaryChange, t]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl sm:max-w-2xl max-h-[90dvh] overflow-y-auto flex flex-col gap-4">
        <DialogHeader>
          <DialogTitle>{t("profileModal.title")}</DialogTitle>
          <DialogDescription>
            {t("profileModal.description")}
          </DialogDescription>
        </DialogHeader>

        <div className="bg-overlay border border-border rounded-xl p-4">
          <p className="text-sm text-secondary leading-relaxed">{summary}</p>
        </div>

        {!adjustOpen && (
          <div className="flex flex-wrap gap-3">
            <Button variant="default" onClick={onSave}>
              {t("profileModal.save")}
            </Button>
            <Button variant="outline" onClick={() => setAdjustOpen(true)}>
              {t("profileModal.adjust")}
            </Button>
          </div>
        )}

        {adjustOpen && (
          <div className="flex flex-col gap-3">
            <Textarea
              value={adjustText}
              onChange={(e) => setAdjustText(e.target.value)}
              placeholder={t("profileModal.adjustPlaceholder")}
              rows={4}
              maxLength={ADJUST_MAX}
              className="border border-border rounded-lg"
            />
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                disabled={reEvaluating}
                onClick={() => {
                  setAdjustOpen(false);
                  setAdjustText("");
                }}
              >
                {t("common:buttons.cancel")}
              </Button>
              <Button
                variant="default"
                disabled={reEvaluating || adjustText.length > ADJUST_MAX}
                onClick={() => setReEvaluating(true)}
              >
                {reEvaluating && (
                  <Loader2 size={16} className="animate-spin mr-2" />
                )}
                <span>
                  {reEvaluating
                    ? t("profileModal.reEvaluating")
                    : t("profileModal.reEvaluate")}
                </span>
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
