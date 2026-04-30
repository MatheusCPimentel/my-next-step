import { AlertTriangle } from "lucide-react";
import { SectionCard } from "@/pages/ResumeAnalyzer/components/_shared/SectionCard";
import { BulletList } from "@/pages/ResumeAnalyzer/components/_shared/BulletList";
import { useT } from "@/i18n/hooks";

export function AttentionPointsCard({
  items,
  delay,
}: {
  items: string[];
  delay?: number;
}) {
  const { t } = useT("resumeAnalyzer");
  return (
    <SectionCard
      title={t("cards.attentionPoints")}
      icon={<AlertTriangle size={16} className="text-amber" />}
      delay={delay}
    >
      <BulletList items={items} dotClass="bg-amber" />
    </SectionCard>
  );
}
