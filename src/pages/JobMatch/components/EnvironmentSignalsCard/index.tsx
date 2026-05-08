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

  const positiveCount = signals.filter((s) => s.type === "positive").length;
  const warningCount = signals.filter((s) => s.type === "warning").length;
  const negativeCount = signals.filter((s) => s.type === "negative").length;

  const footerEntries: Array<{ key: SignalType; text: string }> = [];
  if (positiveCount > 0) {
    footerEntries.push({
      key: "positive",
      text: t("result.envSignalsFooter.positive", { count: positiveCount }),
    });
  }
  if (warningCount > 0) {
    footerEntries.push({
      key: "warning",
      text: t("result.envSignalsFooter.warning", { count: warningCount }),
    });
  }
  if (negativeCount > 0) {
    footerEntries.push({
      key: "negative",
      text: t("result.envSignalsFooter.negative", { count: negativeCount }),
    });
  }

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
      {footerEntries.length > 0 && (
        <div className="mt-auto pt-2.5 border-t border-border text-[11px] text-muted flex flex-wrap gap-x-4 gap-y-1">
          {footerEntries.map((entry) => (
            <span key={entry.key} className="flex items-center gap-1.5">
              <span
                className={`w-1 h-1 rounded-full ${signalDotClass(entry.key)}`}
              />
              {entry.text}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
