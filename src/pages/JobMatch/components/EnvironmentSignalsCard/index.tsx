import { SectionLabel } from "@/components/SectionLabel";
import { signalDotClass } from "@/pages/JobMatch/helpers";
import { useT } from "@/i18n/hooks";

type SignalType = "positive" | "warning" | "negative";

interface EnvironmentSignalsCardProps {
  signals: Array<{ type: SignalType; text: string }>;
}

export function EnvironmentSignalsCard({
  signals,
}: EnvironmentSignalsCardProps) {
  const { t } = useT("jobMatch");
  return (
    <div className="bg-overlay rounded-lg p-4 flex flex-col gap-3 h-full">
      <SectionLabel>{t("scoreCard.environmentAssessment")}</SectionLabel>
      <ul className="flex flex-col gap-2">
        {signals.map((s, i) => (
          <li
            key={i}
            className="flex items-start gap-2 text-sm text-primary"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${signalDotClass(
                s.type,
              )}`}
            />
            <span className="leading-relaxed">{s.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
