import { SectionLabel } from "@/components/SectionLabel";
import { useT } from "@/i18n/hooks";
import { INITIAL_JOBS } from "@/pages/Board/mockData";
import { INITIAL_WEAK_POINTS } from "@/pages/LevelUp/mockData";
import { StatCard } from "./components/StatCard";
import { QuickActionCard } from "./components/QuickActionCard";
import { LevelUpSummary } from "./components/LevelUpSummary";
import { ActivityRow } from "./components/ActivityRow";
import {
  MOCK_ACTIVITIES,
  MOCK_USER,
  QUICK_ACTIONS,
  RECENT_ACTIVITY_LIMIT,
} from "./mockData";

const ACTIVE_JOBS = INITIAL_JOBS.filter((job) => !job.rejection);
const APPLIED_COUNT = ACTIVE_JOBS.filter(
  (job) => job.status === "applied",
).length;
const INTERVIEWING_COUNT = ACTIVE_JOBS.filter(
  (job) => job.status === "interviewing",
).length;
const OFFERS_COUNT = ACTIVE_JOBS.filter((job) => job.status === "offer").length;
const WEAK_POINTS_TOTAL = INITIAL_WEAK_POINTS.length;

function getPeriodKey():
  | "greeting.morning"
  | "greeting.afternoon"
  | "greeting.evening" {
  const hour = new Date().getHours();
  if (hour < 12) return "greeting.morning";
  if (hour < 18) return "greeting.afternoon";
  return "greeting.evening";
}

export function Dashboard() {
  const { t } = useT("dashboard");
  const greeting = t(getPeriodKey());
  const recentActivities = MOCK_ACTIVITIES.slice(0, RECENT_ACTIVITY_LIMIT);

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-8">
      <div>
        <h1 className="text-primary text-2xl md:text-3xl lg:text-4xl">
          {t("greeting.line", { greeting, name: MOCK_USER.name })}
        </h1>
        <p className="text-secondary mt-1">{t("subtitle")}</p>
      </div>

      <section className="flex flex-col gap-3">
        <SectionLabel as="h2" tone="muted" className="font-medium">
          {t("sections.pipeline")}
        </SectionLabel>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label={t("stats.applied")} value={APPLIED_COUNT} />
          <StatCard
            label={t("stats.interviewing")}
            value={INTERVIEWING_COUNT}
            tone="purple"
          />
          <StatCard
            label={t("stats.offers")}
            value={OFFERS_COUNT}
            tone="teal"
          />
          <StatCard label={t("stats.weakPoints")} value={WEAK_POINTS_TOTAL} />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <SectionLabel as="h2" tone="muted" className="font-medium">
          {t("sections.quickActions")}
        </SectionLabel>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {QUICK_ACTIONS.map((action) => (
            <QuickActionCard
              key={action.path}
              label={t(action.labelKey)}
              description={t(action.descriptionKey)}
              path={action.path}
              icon={action.icon}
            />
          ))}
        </div>
      </section>

      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[1.2fr_1fr] lg:gap-6">
        <section className="flex flex-col gap-3">
          <SectionLabel as="h2" tone="muted" className="font-medium">
            {t("sections.recentActivity")}
          </SectionLabel>
          <div className="flex flex-col gap-2">
            {recentActivities.map((activity) => (
              <ActivityRow key={activity.id} activity={activity} />
            ))}
          </div>
        </section>

        <LevelUpSummary />
      </div>
    </div>
  );
}
