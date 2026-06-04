import { ExternalLink } from "lucide-react";
import { AIVerdictCard } from "@/components/AIVerdictCard";
import { ExpandableValue } from "@/components/ExpandableValue";
import i18n from "@/i18n";
import { useT } from "@/i18n/hooks";
import { formatSalary } from "@/lib/salary";
import type { Job, Skill } from "@/pages/Board/types";
import { ViewCard } from "./ViewCard";

function SkillPills({ skills }: { skills: Skill[] }) {
  if (skills.length === 0) {
    return <span className="text-sm text-muted">—</span>;
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {skills.map((s) => (
        <span
          key={s.name}
          className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-surface border border-border text-secondary"
        >
          {s.name}
        </span>
      ))}
    </div>
  );
}

function EmptyValue({ label }: { label: string }) {
  return <p className="text-sm text-muted italic">{label}</p>;
}

interface JobDetailsPanelProps {
  job: Job;
}

export function JobDetailsPanel({ job }: JobDetailsPanelProps) {
  const { t } = useT(["board", "common"]);
  const verdictTitle = t("board:jobView.aiVerdict");
  const noInfo = t("board:jobView.noInformation");
  const hasJobVerdict = !!job.matchVerdict?.trim();

  return (
    <div className="flex flex-col gap-4 mt-2">
      {hasJobVerdict && (
        <AIVerdictCard title={verdictTitle} verdict={job.matchVerdict!} />
      )}

      <ViewCard label={t("board:jobView.description")}>
        {job.description?.trim() ? (
          <ExpandableValue
            value={job.description}
            className="text-sm text-primary leading-relaxed whitespace-pre-wrap"
          />
        ) : (
          <EmptyValue label={noInfo} />
        )}
      </ViewCard>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <ViewCard label={t("board:jobView.requiredSkills")}>
          <SkillPills skills={job.requiredSkills} />
        </ViewCard>
        <ViewCard label={t("board:jobView.niceToHave")}>
          <SkillPills skills={job.niceToHaveSkills} />
        </ViewCard>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <ViewCard label={t("board:jobView.contract")}>
          {job.contractType?.trim() ? (
            <p className="text-sm text-primary">{job.contractType}</p>
          ) : (
            <EmptyValue label={noInfo} />
          )}
        </ViewCard>
        <ViewCard label={t("board:jobView.salary")}>
          {job.salary ? (
            <p className="text-sm text-primary">
              {formatSalary(job.salary, i18n.language, t)}
            </p>
          ) : (
            <EmptyValue label={noInfo} />
          )}
        </ViewCard>
      </div>

      <ViewCard label={t("board:jobView.benefits")}>
        {job.benefits?.trim() ? (
          <ExpandableValue
            value={job.benefits}
            className="text-sm text-primary leading-relaxed whitespace-pre-wrap"
          />
        ) : (
          <EmptyValue label={noInfo} />
        )}
      </ViewCard>

      <ViewCard label={t("board:jobView.jobUrl")}>
        {job.jobUrl?.trim() ? (
          <a
            href={job.jobUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-purple-soft hover:text-purple-mid break-all"
          >
            <span className="break-all">{job.jobUrl}</span>
            <ExternalLink size={12} className="shrink-0" />
          </a>
        ) : (
          <EmptyValue label={noInfo} />
        )}
      </ViewCard>

      <ViewCard label={t("board:jobView.notes")}>
        {job.notes?.trim() ? (
          <ExpandableValue
            value={job.notes}
            className="text-sm text-primary leading-relaxed whitespace-pre-wrap"
          />
        ) : (
          <EmptyValue label={noInfo} />
        )}
      </ViewCard>
    </div>
  );
}
