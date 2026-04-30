import { AlertCircle } from "lucide-react";
import { SectionCard } from "@/pages/ResumeAnalyzer/components/_shared/SectionCard";
import { BulletList } from "@/pages/ResumeAnalyzer/components/_shared/BulletList";
import { useT } from "@/i18n/hooks";

export function WeaknessesCard({
  items,
  delay,
}: {
  items: string[];
  delay?: number;
}) {
  const { t } = useT("resumeAnalyzer");
  return (
    <SectionCard
      title={t("cards.weaknesses")}
      icon={<AlertCircle size={16} className="text-coral" />}
      delay={delay}
    >
      <BulletList items={items} dotClass="bg-coral" />
    </SectionCard>
  );
}
