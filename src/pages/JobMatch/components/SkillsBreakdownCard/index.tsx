import type { Skill } from "@/pages/Board/types";
import { SectionLabel } from "@/components/SectionLabel";
import { TagInput } from "@/components/TagInput";
import { useT } from "@/i18n/hooks";

interface SkillsBreakdownCardProps {
  required: Skill[];
  niceToHave: Skill[];
}

export function SkillsBreakdownCard({
  required,
  niceToHave,
}: SkillsBreakdownCardProps) {
  const { t } = useT("jobMatch");
  return (
    <div className="bg-overlay rounded-lg p-4 flex flex-col gap-4 h-full">
      <SectionLabel>{t("result.skillsBreakdown")}</SectionLabel>
      <div className="flex flex-col gap-2">
        <SectionLabel tone="muted">
          {t("result.requiredSkills")}
        </SectionLabel>
        <TagInput value={required} onChange={() => {}} isEditable={false} />
      </div>
      <div className="flex flex-col gap-2">
        <SectionLabel tone="muted">
          {t("result.niceToHaveSkills")}
        </SectionLabel>
        <TagInput value={niceToHave} onChange={() => {}} isEditable={false} />
      </div>
    </div>
  );
}
