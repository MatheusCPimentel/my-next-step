import { Trans } from "react-i18next";
import { ArrowRight, Plus, X } from "lucide-react";
import type { Activity } from "../../types";

export function ActivityRow({ activity }: { activity: Activity }) {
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
