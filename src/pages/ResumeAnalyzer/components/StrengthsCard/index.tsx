import { CheckCircle } from "lucide-react";
import { SectionCard } from "@/pages/ResumeAnalyzer/components/_shared/SectionCard";
import { BulletList } from "@/pages/ResumeAnalyzer/components/_shared/BulletList";
import { useT } from "@/i18n/hooks";

export function StrengthsCard({
  items,
  delay,
}: {
  items: string[];
  delay?: number;
}) {
  const { t } = useT("resumeAnalyzer");
  return (
    <SectionCard
      title={t("cards.strengths")}
      icon={<CheckCircle size={16} className="text-teal" />}
      delay={delay}
    >
      <BulletList items={items} dotClass="bg-teal" />
    </SectionCard>
  );
}
