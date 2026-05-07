import { SectionLabel } from "@/components/SectionLabel";
import { useT } from "@/i18n/hooks";

interface BenefitsCardProps {
  benefits: string;
}

export function BenefitsCard({ benefits }: BenefitsCardProps) {
  const { t } = useT("jobMatch");
  const items = benefits
    .split(",")
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="bg-overlay rounded-lg p-4 flex flex-col gap-2 h-full">
      <SectionLabel>{t("result.benefits")}</SectionLabel>
      <ul className="grid grid-cols-1 lg:grid-cols-2 gap-x-4 gap-y-2">
        {items.map((b) => (
          <li key={b} className="flex items-center text-sm text-primary">
            <span className="w-1 h-1 rounded-full bg-muted inline-block mr-2 flex-shrink-0" />
            {b}
          </li>
        ))}
      </ul>
    </div>
  );
}
