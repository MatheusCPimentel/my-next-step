import { SectionLabel } from "@/components/SectionLabel";
import { useT } from "@/i18n/hooks";

interface JobOverviewCardProps {
  overview: string;
}

export function JobOverviewCard({ overview }: JobOverviewCardProps) {
  const { t } = useT("jobMatch");
  return (
    <div className="bg-overlay rounded-lg p-4 flex flex-col gap-2 h-full">
      <SectionLabel>{t("result.jobOverview")}</SectionLabel>
      <p className="text-sm text-primary leading-relaxed">{overview}</p>
    </div>
  );
}
