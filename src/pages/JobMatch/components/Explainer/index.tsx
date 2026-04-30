import { FeatureSteps } from "@/components/FeatureSteps";
import { ScoreBar } from "@/pages/JobMatch/components/ScoreBar";
import { SectionLabel } from "@/components/SectionLabel";
import { useT } from "@/i18n/hooks";

export function Explainer() {
  const { t } = useT("jobMatch");

  const EXTRAS = [
    { label: t("explainer.extras.skillsBreakdown"), dotClass: "bg-teal" },
    { label: t("explainer.extras.environmentSignals"), dotClass: "bg-amber" },
    { label: t("explainer.extras.contractAndSalary"), dotClass: "bg-muted" },
    { label: t("explainer.extras.benefits"), dotClass: "bg-muted" },
    { label: t("explainer.extras.finalVerdict"), dotClass: "bg-purple" },
  ];

  return (
    <div className="flex flex-col gap-3">
      <FeatureSteps
        title={t("explainer.howItWorksTitle")}
        items={[
          {
            title: t("explainer.steps.pasteTitle"),
            description: t("explainer.steps.pasteDescription"),
          },
          {
            title: t("explainer.steps.compareTitle"),
            description: t("explainer.steps.compareDescription"),
          },
          {
            title: t("explainer.steps.scoresTitle"),
            description: t("explainer.steps.scoresDescription"),
          },
          {
            title: t("explainer.steps.pitchTitle"),
            description: t("explainer.steps.pitchDescription"),
          },
        ]}
      />

      <div className="bg-overlay rounded-lg p-4 flex flex-col gap-3">
        <span className="text-sm font-medium text-primary">
          {t("explainer.whatYoullGet")}
        </span>
        <SectionLabel>{t("explainer.exampleOutput")}</SectionLabel>
        <div className="flex flex-col gap-3">
          <ScoreBar
            label={t("scoreBar.opportunityScore")}
            sublabel={t("scoreBar.opportunitySublabel")}
            value={72}
            barClass="bg-teal"
          />
          <ScoreBar
            label={t("scoreBar.fitScore")}
            sublabel={t("scoreBar.fitSublabel")}
            value={78}
            barClass="bg-teal"
          />
          <ScoreBar
            label={t("scoreBar.environment")}
            sublabel={t("scoreBar.environmentSublabel")}
            value={65}
            barClass="bg-teal"
          />
        </div>
        <div className="h-px bg-border" />
        <ul className="flex flex-col gap-2">
          {EXTRAS.map((extra) => (
            <li key={extra.label} className="flex items-center gap-2">
              <span
                className={`w-1.5 h-1.5 rounded-full ${extra.dotClass}`}
              />
              <span className="text-xs text-muted">{extra.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
