import { Kanban, FileText, Briefcase, TrendingUp } from "lucide-react";
import type { Activity } from "./types";

export const MOCK_USER = { name: "John" };

export const RECENT_ACTIVITY_LIMIT = 3;

export const QUICK_ACTIONS = [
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

export const MOCK_ACTIVITIES: Activity[] = [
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
