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

const MOCK_USER = { name: "John" };

const MOCK_STATS = {
  openProcesses: 3,
  improvementPoints: 7,
};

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

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-1">
      <span className="text-4xl font-medium text-primary">{value}</span>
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

function ActivityRow({ activity }: { activity: Activity }) {
  const { kind, company, target, timeAgo } = activity;

  const iconWrapperClass =
    kind === "moved"
      ? "bg-purple/10 text-purple"
      : kind === "added"
        ? "bg-teal/10 text-teal"
        : "bg-overlay text-muted";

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

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-10">
      <div>
        <h1 className="text-primary text-2xl md:text-3xl lg:text-4xl">
          {t("greeting.line", { greeting, name: MOCK_USER.name })}
        </h1>
        <p className="text-secondary mt-1">{t("subtitle")}</p>
      </div>

      <section className="flex flex-col gap-3">
        <SectionLabel as="h2" tone="muted" className="font-medium">
          {t("sections.overview")}
        </SectionLabel>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard
            label={t("stats.openProcesses")}
            value={MOCK_STATS.openProcesses}
          />
          <StatCard
            label={t("stats.improvementPoints")}
            value={MOCK_STATS.improvementPoints}
          />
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

      <section className="flex flex-col gap-3">
        <SectionLabel as="h2" tone="muted" className="font-medium">
          {t("sections.recentActivity")}
        </SectionLabel>
        <div className="flex flex-col gap-2">
          {MOCK_ACTIVITIES.map((activity) => (
            <ActivityRow key={activity.id} activity={activity} />
          ))}
        </div>
      </section>
    </div>
  );
}
