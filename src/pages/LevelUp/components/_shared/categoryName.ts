import type { useT } from "@/i18n/hooks";
import { INITIAL_CATEGORIES } from "@/pages/LevelUp/mockData";
import type { WeakPointCategory } from "@/pages/LevelUp/types";

type TFunction = ReturnType<typeof useT>["t"];

const SEED_NAMES_BY_ID = new Map(
  INITIAL_CATEGORIES.map((c) => [c.id, c.name]),
);

export function getCategoryDisplayName(
  category: WeakPointCategory,
  t: TFunction,
): string {
  const seedName = SEED_NAMES_BY_ID.get(category.id);
  const isUserRenamed = seedName !== undefined && category.name !== seedName;
  if (isUserRenamed) return category.name;
  return t(`categories.${category.id}`, { defaultValue: category.name });
}
