import type { WeakPointCategory } from "@/pages/LevelUp/types";

export const COLOR_DOT: Record<WeakPointCategory["color"], string> = {
  coral: "bg-coral",
  purple: "bg-purple",
  teal: "bg-teal",
  amber: "bg-amber",
  blue: "bg-blue",
};

export const AVAILABLE_COLORS: WeakPointCategory["color"][] = [
  "coral",
  "amber",
  "teal",
  "purple",
  "blue",
];
