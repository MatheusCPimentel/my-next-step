import { fitScoreClasses } from "@/lib/fitScore";
import { ScoreBar } from "@/pages/JobMatch/components/ScoreBar";
import { SectionLabel } from "@/components/SectionLabel";
import { ScoreRing } from "@/components/ScoreRing";
import { useT } from "@/i18n/hooks";

interface ScoreCardProps {
  opportunityScore: number;
  fitScore: number;
  environmentScore: number | null | undefined;
  opportunityDescription: string;
}

type OpportunityLabelKey =
  | "scoreCard.opportunityLabels.notWorth"
  | "scoreCard.opportunityLabels.borderline"
  | "scoreCard.opportunityLabels.partial"
  | "scoreCard.opportunityLabels.good"
  | "scoreCard.opportunityLabels.excellent";

function opportunityLabelKey(score: number): OpportunityLabelKey {
  if (score < 50) return "scoreCard.opportunityLabels.notWorth";
  if (score < 60) return "scoreCard.opportunityLabels.borderline";
  if (score < 70) return "scoreCard.opportunityLabels.partial";
  if (score < 80) return "scoreCard.opportunityLabels.good";
  return "scoreCard.opportunityLabels.excellent";
}

export function ScoreCard({
  opportunityScore,
  fitScore,
  environmentScore,
  opportunityDescription,
}: ScoreCardProps) {
  const { t } = useT("jobMatch");
  const opportunity = fitScoreClasses(opportunityScore);
  const showEnvironment = typeof environmentScore === "number";

  return (
    <div className="bg-overlay rounded-lg p-4 flex flex-col gap-4 h-full">
      <div className="flex items-center gap-4">
        <ScoreRing
          score={opportunityScore}
          colorClass={opportunity.text}
          subLabel={t("scoreCard.scoreOf100")}
        />
        <div className="flex flex-col gap-1.5 flex-1 min-w-0">
          <SectionLabel tone="muted">
            {t("scoreCard.opportunityScore")}
          </SectionLabel>
          <span
            className={`inline-flex w-fit items-center px-2 py-0.5 rounded text-xs ${opportunity.badge}`}
          >
            {t(opportunityLabelKey(opportunityScore))}
          </span>
          <p className="text-xs text-muted leading-relaxed">
            {opportunityDescription}
          </p>
        </div>
      </div>

      <div className="h-px bg-border" />

      <div className="flex flex-col gap-3">
        <ScoreBar
          label={t("scoreCard.fitScore")}
          sublabel={t("scoreCard.fitSublabel")}
          value={fitScore}
          barClass="bg-teal"
        />
        {showEnvironment && (
          <ScoreBar
            label={t("scoreCard.environment")}
            sublabel={t("scoreCard.environmentSublabel")}
            value={environmentScore}
            barClass="bg-muted"
          />
        )}
      </div>
    </div>
  );
}
