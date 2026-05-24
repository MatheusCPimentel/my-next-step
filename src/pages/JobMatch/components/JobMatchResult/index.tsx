import { useMemo, type ReactNode, type RefObject } from "react";
import { Check, Info, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AIVerdictCard } from "@/components/AIVerdictCard";
import { MagicLoading } from "@/components/MagicLoading";
import { ScoreCard } from "@/pages/JobMatch/components/ScoreCard";
import { StaggerItem } from "@/pages/JobMatch/components/StaggerItem";
import { PitchCard } from "@/pages/JobMatch/components/PitchCard";
import { JobOverviewCard } from "@/pages/JobMatch/components/JobOverviewCard";
import { EnvironmentSignalsCard } from "@/pages/JobMatch/components/EnvironmentSignalsCard";
import { SkillsBreakdownCard } from "@/pages/JobMatch/components/SkillsBreakdownCard";
import { CompensationCard } from "@/pages/JobMatch/components/CompensationCard";
import { BenefitsCard } from "@/pages/JobMatch/components/BenefitsCard";
import { useT } from "@/i18n/hooks";
import { MOCK_RESULT, PITCH_TEXT } from "@/pages/JobMatch/mockData";

interface JobMatchResultProps {
  titleBlock: ReactNode;
  onReset: () => void;
  onAddToBoard: () => void;
  pitchRef: RefObject<HTMLDivElement | null>;
  showPitch: boolean;
  pitchLoading: boolean;
  pitchCopied: boolean;
  onGeneratePitch: () => void;
  onCopyPitch: () => void;
}

export function JobMatchResult({
  titleBlock,
  onReset,
  onAddToBoard,
  pitchRef,
  showPitch,
  pitchLoading,
  pitchCopied,
  onGeneratePitch,
  onCopyPitch,
}: JobMatchResultProps) {
  const { t } = useT(["jobMatch", "common"]);

  const pitchLoadingMessages = useMemo(
    () => [
      t("jobMatch:pitchLoading.composing"),
      t("jobMatch:pitchLoading.highlighting"),
    ],
    [t],
  );

  const generateIcon = pitchLoading ? (
    <Loader2 size={16} className="animate-spin mr-2" />
  ) : showPitch ? (
    <Check size={14} className="mr-2" />
  ) : (
    <Sparkles size={14} className="mr-2" />
  );
  const generateLabel = pitchLoading
    ? t("jobMatch:result.pitch.generating")
    : showPitch
      ? t("jobMatch:result.pitch.generated")
      : t("jobMatch:result.pitch.whyFit");

  const generateActions = (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled={pitchLoading || showPitch}
        onClick={onGeneratePitch}
        className={showPitch ? "opacity-60 cursor-not-allowed" : undefined}
      >
        {generateIcon}
        <span>{generateLabel}</span>
      </Button>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={t("jobMatch:result.pitch.tooltipAria")}
            className="text-muted hover:text-primary transition-colors"
          >
            <Info size={16} />
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{t("jobMatch:result.pitch.tooltipText")}</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        {titleBlock}
        <div className="flex items-center gap-3 shrink-0">
          <Button variant="outline" size="sm" onClick={onReset}>
            <RotateCcw size={16} className="mr-2" />
            <span>{t("jobMatch:result.analyzeAnother")}</span>
          </Button>
          <Button variant="default" size="sm" onClick={onAddToBoard}>
            {t("jobMatch:result.addToBoard")}
          </Button>
        </div>
      </div>

      <StaggerItem delay={0}>
        <AIVerdictCard
          title={t("common:aiVerdict.finalTitle")}
          verdict={MOCK_RESULT.finalVerdict}
          action={MOCK_RESULT.fitScore >= 60 ? generateActions : undefined}
        />
      </StaggerItem>

      {pitchLoading ? (
        <MagicLoading
          messages={pitchLoadingMessages}
          minHeight={200}
          variant="compact"
        />
      ) : (
        <PitchCard
          show={showPitch}
          pitchText={PITCH_TEXT}
          copied={pitchCopied}
          onCopy={onCopyPitch}
          pitchRef={pitchRef}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StaggerItem delay={0.15} className="md:col-span-2">
          <JobOverviewCard overview={MOCK_RESULT.jobOverview} />
        </StaggerItem>

        <StaggerItem delay={0.3}>
          <ScoreCard
            opportunityScore={MOCK_RESULT.opportunityScore}
            fitScore={MOCK_RESULT.fitScore}
            environmentScore={MOCK_RESULT.environmentScore}
            opportunityDescription={MOCK_RESULT.opportunityDescription}
          />
        </StaggerItem>

        <StaggerItem delay={0.3}>
          <EnvironmentSignalsCard signals={MOCK_RESULT.environmentSignals} />
        </StaggerItem>

        <StaggerItem delay={0.45}>
          <SkillsBreakdownCard
            required={MOCK_RESULT.requiredSkills}
            niceToHave={MOCK_RESULT.niceToHaveSkills}
          />
        </StaggerItem>

        <div className="flex flex-col gap-4">
          <StaggerItem delay={0.45} className="flex-1">
            <CompensationCard
              salary={MOCK_RESULT.salary}
              contractType={MOCK_RESULT.contractType}
              workType={MOCK_RESULT.workType}
            />
          </StaggerItem>

          <StaggerItem delay={0.45} className="flex-1">
            <BenefitsCard benefits={MOCK_RESULT.benefits} />
          </StaggerItem>
        </div>
      </div>
    </div>
  );
}
