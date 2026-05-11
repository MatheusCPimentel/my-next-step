import { SectionLabel } from "@/components/SectionLabel";
import { useT } from "@/i18n/hooks";

interface CompensationCardProps {
  salary: string;
  contractType: string;
  workType: string;
}

export function CompensationCard({
  salary,
  contractType,
  workType,
}: CompensationCardProps) {
  const { t } = useT("jobMatch");
  return (
    <div className="bg-overlay rounded-lg p-4 flex flex-col gap-4 h-full">
      <SectionLabel>{t("result.compensationFormat")}</SectionLabel>
      <div className="flex flex-col gap-1 pb-4 border-b border-border">
        <SectionLabel tone="muted">{t("result.salary")}</SectionLabel>
        <span className="text-lg font-medium text-primary">{salary}</span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <SectionLabel tone="muted">
            {t("result.contractType")}
          </SectionLabel>
          <span className="text-sm font-medium text-primary">
            {contractType}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <SectionLabel tone="muted">{t("result.workType")}</SectionLabel>
          <span className="text-sm font-medium text-primary">{workType}</span>
        </div>
      </div>
    </div>
  );
}
