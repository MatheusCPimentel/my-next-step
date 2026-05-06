import { Link } from "react-router-dom";
import { Trans } from "react-i18next";
import {
  Kanban,
  FileText,
  Briefcase,
  TrendingUp,
  ArrowRight,
  Plus,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionLabel } from "@/components/SectionLabel";
import { useT } from "@/i18n/hooks";
import { INITIAL_JOBS } from "@/pages/Board/mockData";
import {
  INITIAL_CATEGORIES,
  INITIAL_WEAK_POINTS,
} from "@/pages/LevelUp/mockData";
import { COLOR_DOT } from "@/pages/LevelUp/components/_shared/colorMap";

const MOCK_USER = { name: "John" };

const RECENT_ACTIVITY_LIMIT = 3;
const LEVEL_UP_CATEGORIES_LIMIT = 4;

const ACTIVE_JOBS = INITIAL_JOBS.filter((job) => !job.rejection);
const APPLIED_COUNT = ACTIVE_JOBS.filter(
  (job) => job.status === "applied",
).length;
const INTERVIEWING_COUNT = ACTIVE_JOBS.filter(
  (job) => job.status === "interviewing",
).length;
const OFFERS_COUNT = ACTIVE_JOBS.filter((job) => job.status === "offer").length;
const WEAK_POINTS_TOTAL = INITIAL_WEAK_POINTS.length;
const WEAK_POINTS_BY_CATEGORY = INITIAL_WEAK_POINTS.reduce<Map<string, number>>(
  (acc, wp) => {
    acc.set(wp.categoryId, (acc.get(wp.categoryId) ?? 0) + 1);
    return acc;
  },
  new Map(),
);

const QUICK_ACTIONS = [
  {
    labelKey: "quickActions.board.label",
    descriptionKey: "quickActions.board.description",
    path: "/board",
    icon: Kanban,
  },
  {
    labelKey: "quickActions.resume.label",
    descriptionKey: "quickActions.resume.description",
    path: "/resume",
    icon: FileText,
  },
  {
    labelKey: "quickActions.jobMatch.label",
    descriptionKey: "quickActions.jobMatch.description",
    path: "/job-match",
    icon: Briefcase,
  },
  {
    labelKey: "quickActions.levelUp.label",
    descriptionKey: "quickActions.levelUp.description",
    path: "/levelup",
    icon: TrendingUp,
  },
] as const;

interface Activity {
  id: string;
  kind: "moved" | "added" | "discarded";
  company: string;
  target?: string;
  timeAgo: string;
}

const MOCK_ACTIVITIES: Activity[] = [
  {
    id: "a1",
    kind: "moved",
    company: "Stripe",
    target: "Technical Interview",
    timeAgo: "2 days ago",
  },
  { id: "a2", kind: "added", company: "Linear", timeAgo: "4 days ago" },
  {
    id: "a3",
    kind: "moved",
    company: "GitHub",
    target: "HR Interview",
    timeAgo: "1 week ago",
  },
  {
    id: "a4",
    kind: "discarded",
    company: "Acme Corp",
    timeAgo: "2 weeks ago",
  },
  {
    id: "a5",
    kind: "moved",
    company: "Figma",
    target: "Offer",
    timeAgo: "3 weeks ago",
  },
];

function getPeriodKey():
  | "greeting.morning"
  | "greeting.afternoon"
  | "greeting.evening" {
  const hour = new Date().getHours();
  if (hour < 12) return "greeting.morning";
  if (hour < 18) return "greeting.afternoon";
  return "greeting.evening";
}

type StatTone = "primary" | "purple" | "teal" | "coral";

const STAT_TONE_CLASS: Record<StatTone, string> = {
  primary: "text-primary",
  purple: "text-purple",
  teal: "text-teal",
  coral: "text-coral",
};

function StatCard({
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

function QuickActionCard({
  label,
  description,
  path,
  icon: Icon,
}: {
  label: string;
  description: string;
  path: string;
  icon: LucideIcon;
}) {
  return (
    <Link
      to={path}
      className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4 hover:border-border-hover transition-colors"
    >
      <div className="w-10 h-10 rounded-lg bg-purple/10 flex items-center justify-center text-purple">
        <Icon size={20} />
      </div>
      <div>
        <p className="text-sm font-medium text-primary">{label}</p>
        <p className="text-sm text-secondary mt-1 leading-relaxed">
          {description}
        </p>
      </div>
    </Link>
  );
}

function LevelUpSummary() {
  const { t } = useT("dashboard");
  const { t: tLevel } = useT("levelUp");

  return (
    <section className="flex flex-col gap-3">
      <SectionLabel as="h2" tone="muted" className="font-medium">
        {t("sections.levelUp")}
      </SectionLabel>
      <ul className="flex flex-col gap-2">
        {INITIAL_CATEGORIES.slice(0, LEVEL_UP_CATEGORIES_LIMIT).map(
          (category) => {
            const count = WEAK_POINTS_BY_CATEGORY.get(category.id) ?? 0;
            const categoryName = tLevel(`categories.${category.id}`, {
              defaultValue: category.name,
            });
            return (
              <li
                key={category.id}
                className="bg-surface border border-border rounded-xl p-4 flex items-center gap-3"
              >
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${COLOR_DOT[category.color]}`}
                />
                <span className="text-sm text-primary shrink-0">
                  {categoryName}
                </span>
                <span className="text-xs text-muted bg-overlay px-2 py-0.5 rounded-full ml-auto truncate min-w-0">
                  {t("levelUpSummary.pointsToReview", { count })}
                </span>
              </li>
            );
          },
        )}
      </ul>
    </section>
  );
}

function ActivityRow({ activity }: { activity: Activity }) {
  const { kind, company, target, timeAgo } = activity;

  const iconWrapperClass =
    kind === "moved"
      ? "bg-purple/10 text-purple"
      : kind === "added"
        ? "bg-teal/10 text-teal"
        : "bg-coral/10 text-coral";

  const Icon = kind === "moved" ? ArrowRight : kind === "added" ? Plus : X;

  return (
    <div className="bg-surface border border-border rounded-xl p-4 flex items-center gap-3">
      <div
        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${iconWrapperClass}`}
      >
        <Icon size={18} />
      </div>
      <div className="flex flex-col gap-0.5 min-w-0">
        <p className="text-sm text-primary">
          {kind === "moved" && (
            <Trans
              ns="dashboard"
              i18nKey="activity.moved"
              values={{ company, target: target ?? "" }}
              components={{ strong: <strong className="font-medium" /> }}
            />
          )}
          {kind === "added" && (
            <Trans
              ns="dashboard"
              i18nKey="activity.added"
              values={{ company }}
              components={{ strong: <strong className="font-medium" /> }}
            />
          )}
          {kind === "discarded" && (
            <Trans
              ns="dashboard"
              i18nKey="activity.discarded"
              values={{ company }}
              components={{ strong: <strong className="font-medium" /> }}
            />
          )}
        </p>
        <span className="text-xs text-muted">{timeAgo}</span>
      </div>
    </div>
  );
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
