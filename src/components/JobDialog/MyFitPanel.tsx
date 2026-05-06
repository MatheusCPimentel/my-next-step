import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AIVerdictCard } from "@/components/AIVerdictCard";
import { useT } from "@/i18n/hooks";
import type { JobMatch, Signal, SkillBreakdown } from "@/pages/Board/types";
import { ViewCard } from "./ViewCard";
import { SIGNAL_DOT_CLASS, SKILL_PREVIEW_LIMIT, fitTone } from "./helpers";

function SignalBullets({ signals }: { signals: Signal[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {signals.map((s, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-primary">
          <span
            className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${SIGNAL_DOT_CLASS[s.type]}`}
          />
          <span className="leading-relaxed">{s.text}</span>
        </li>
      ))}
    </ul>
  );
}

function SkillBar({ skill }: { skill: SkillBreakdown }) {
  const tone = fitTone(skill.score);
  return (
    <div className="flex items-center gap-3">
      <span className="w-32 shrink-0 text-sm text-primary truncate">
        {skill.name}
      </span>
      <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${tone.bar}`}
          style={{ width: `${skill.score}%` }}
        />
      </div>
      <span className={`w-10 text-right text-sm tabular-nums ${tone.text}`}>
        {skill.score}%
      </span>
    </div>
  );
}

function SkillSection({
  label,
  skills,
  showMoreLabel,
  showLessLabel,
}: {
  label: string;
  skills: SkillBreakdown[];
  showMoreLabel: (hidden: number) => string;
  showLessLabel: string;
}) {
  const [open, setOpen] = useState(true);
  const [showAll, setShowAll] = useState(false);
  if (skills.length === 0) return null;
  const sorted = [...skills].sort((a, b) => b.score - a.score);
  const visible = showAll ? sorted : sorted.slice(0, SKILL_PREVIEW_LIMIT);
  const hidden = sorted.length - SKILL_PREVIEW_LIMIT;
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex items-center justify-between gap-2 text-sm text-secondary hover:text-primary transition-colors"
      >
        <span>{label}</span>
        <ChevronDown
          size={14}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="flex flex-col gap-2 pt-1">
          {visible.map((s) => (
            <SkillBar key={s.name} skill={s} />
          ))}
          {hidden > 0 && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="self-start text-xs text-purple-soft hover:text-purple-mid transition-colors"
            >
              {showAll ? showLessLabel : showMoreLabel(hidden)}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function MetricCard({
  label,
  score,
  toneClass,
}: {
  label: string;
  score: number;
  toneClass: string;
}) {
  return (
    <div className="bg-overlay rounded-lg p-4 flex flex-col items-center gap-1">
      <span className={`text-3xl font-medium tabular-nums ${toneClass}`}>
        {score}
      </span>
      <span className="text-xs text-muted">{label}</span>
    </div>
  );
}

interface MyFitPanelProps {
  jobMatch: JobMatch;
}

export function MyFitPanel({ jobMatch }: MyFitPanelProps) {
  const { t } = useT(["board"]);
  const requiredBreakdown = jobMatch.skillBreakdown.filter((s) => s.required);
  const niceBreakdown = jobMatch.skillBreakdown.filter((s) => !s.required);
  const hasMyFitVerdict = !!jobMatch.verdict?.trim();
  const showMoreLabel = (count: number) =>
    t("board:jobView.showMore", { count });
  const showLessLabel = t("board:jobView.showLess");

  return (
    <div className="flex flex-col gap-4 mt-2">
      <div className="grid grid-cols-3 gap-3">
        <MetricCard
          label={t("board:jobView.fit")}
          score={jobMatch.fitScore}
          toneClass="text-teal"
        />
        <MetricCard
          label={t("board:jobView.opportunity")}
          score={jobMatch.opportunityScore}
          toneClass="text-purple-soft"
        />
        <MetricCard
          label={t("board:jobView.environment")}
          score={jobMatch.environmentScore}
          toneClass="text-blue"
        />
      </div>

      {hasMyFitVerdict && (
        <AIVerdictCard
          title={t("board:jobView.aiVerdict")}
          verdict={jobMatch.verdict}
        />
      )}

      {jobMatch.environmentBullets.length > 0 && (
        <ViewCard label={t("board:jobView.environmentAssessment")}>
          <SignalBullets signals={jobMatch.environmentBullets} />
        </ViewCard>
      )}

      {jobMatch.skillBreakdown.length > 0 && (
        <ViewCard label={t("board:jobView.skills")}>
          <div className="flex flex-col">
            <SkillSection
              label={t("board:jobView.requiredSkills")}
              skills={requiredBreakdown}
              showMoreLabel={showMoreLabel}
              showLessLabel={showLessLabel}
            />
            {requiredBreakdown.length > 0 && niceBreakdown.length > 0 && (
              <div className="border-t border-border my-3" />
            )}
            <SkillSection
              label={t("board:jobView.niceToHave")}
              skills={niceBreakdown}
              showMoreLabel={showMoreLabel}
              showLessLabel={showLessLabel}
            />
          </div>
        </ViewCard>
      )}
    </div>
  );
}
