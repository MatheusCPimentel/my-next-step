export type StatTone = "primary" | "purple" | "teal" | "coral";

const STAT_TONE_CLASS: Record<StatTone, string> = {
  primary: "text-primary",
  purple: "text-purple",
  teal: "text-teal",
  coral: "text-coral",
};

export function StatCard({
  label,
  value,
  tone = "primary",
}: {
  label: string;
  value: number;
  tone?: StatTone;
}) {
  return (
    <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-1">
      <span className={`text-4xl font-medium ${STAT_TONE_CLASS[tone]}`}>
        {value}
      </span>
      <span className="text-sm text-muted">{label}</span>
    </div>
  );
}
