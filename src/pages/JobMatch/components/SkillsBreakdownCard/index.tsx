import type { Skill } from "@/pages/Board/types";
import { SectionLabel } from "@/components/SectionLabel";
import { TagInput } from "@/components/TagInput";
import { useT } from "@/i18n/hooks";

interface SkillsBreakdownCardProps {
  required: Skill[];
  niceToHave: Skill[];
}

type FooterKey = "fit" | "partial" | "missing";

const FOOTER_DOT_CLASS: Record<FooterKey, string> = {
  fit: "bg-teal",
  partial: "bg-amber",
  missing: "bg-red-500",
};

export function SkillsBreakdownCard({
  required,
  niceToHave,
}: SkillsBreakdownCardProps) {
  const { t } = useT("jobMatch");

  const fitCount = required.filter((s) => s.variant === "success").length;
  const partialCount = required.filter((s) => s.variant === "warning").length;
  const missingCount = required.filter((s) => s.variant === "danger").length;

  const footerEntries: Array<{ key: FooterKey; text: string }> = [];
  if (fitCount > 0) {
    footerEntries.push({
      key: "fit",
      text: t("result.skillsBreakdownFooter.fit", { count: fitCount }),
    });
  }
  if (partialCount > 0) {
    footerEntries.push({
      key: "partial",
      text: t("result.skillsBreakdownFooter.partial", { count: partialCount }),
    });
  }
  if (missingCount > 0) {
    footerEntries.push({
      key: "missing",
      text: t("result.skillsBreakdownFooter.missing", { count: missingCount }),
    });
  }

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
      {footerEntries.length > 0 && (
        <div className="mt-auto pt-2.5 border-t border-border text-[11px] text-muted flex flex-wrap gap-x-4 gap-y-1">
          {footerEntries.map((entry) => (
            <span key={entry.key} className="flex items-center gap-1.5">
              <span
                className={`w-1 h-1 rounded-full ${FOOTER_DOT_CLASS[entry.key]}`}
              />
              {entry.text}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
