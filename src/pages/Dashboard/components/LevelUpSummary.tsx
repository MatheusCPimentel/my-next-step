import { SectionLabel } from "@/components/SectionLabel";
import { useT } from "@/i18n/hooks";
import {
  INITIAL_CATEGORIES,
  INITIAL_WEAK_POINTS,
} from "@/pages/LevelUp/mockData";
import { COLOR_DOT } from "@/pages/LevelUp/components/_shared/colorMap";

const LEVEL_UP_CATEGORIES_LIMIT = 4;

const WEAK_POINTS_BY_CATEGORY = INITIAL_WEAK_POINTS.reduce<Map<string, number>>(
  (acc, wp) => {
    acc.set(wp.categoryId, (acc.get(wp.categoryId) ?? 0) + 1);
    return acc;
  },
  new Map(),
);

export function LevelUpSummary() {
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
