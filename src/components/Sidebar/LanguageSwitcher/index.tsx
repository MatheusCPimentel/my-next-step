import { type ComponentType } from "react";
import { ChevronDown } from "lucide-react";
import { US, BR, ES } from "country-flag-icons/react/3x2";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useT } from "@/i18n/hooks";
import {
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from "@/i18n/config";

const FLAG_COMPONENTS: Record<
  SupportedLanguage,
  ComponentType<{ className?: string; title?: string }>
> = {
  en: US,
  pt: BR,
  es: ES,
};

const NATIVE_NAMES: Record<SupportedLanguage, string> = {
  en: "English",
  pt: "Português",
  es: "Español",
};

interface LanguageSwitcherProps {
  collapsed: boolean;
}

export function LanguageSwitcher({ collapsed }: LanguageSwitcherProps) {
  const { t, i18n } = useT();
  const current = (
    SUPPORTED_LANGUAGES.includes(i18n.resolvedLanguage as SupportedLanguage)
      ? i18n.resolvedLanguage
      : "en"
  ) as SupportedLanguage;
  const CurrentFlag = FLAG_COMPONENTS[current];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("action.switchLanguage")}
          className={
            collapsed
              ? "w-10 h-10 flex items-center justify-center rounded hover:bg-overlay text-muted bg-transparent border-0 cursor-pointer mx-auto"
              : "flex items-center gap-1.5 h-10 px-2 rounded hover:bg-overlay text-muted bg-transparent border-0 cursor-pointer"
          }
        >
          <CurrentFlag
            className="w-5 h-auto rounded-[2px]"
            title={NATIVE_NAMES[current]}
          />
          {!collapsed && (
            <ChevronDown size={14} data-testid="language-trigger-chevron" />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {SUPPORTED_LANGUAGES.map((lng) => {
          const Flag = FLAG_COMPONENTS[lng];
          const isActive = lng === current;
          return (
            <DropdownMenuItem
              key={lng}
              onSelect={() => void i18n.changeLanguage(lng)}
              className={`flex items-center gap-2 cursor-pointer ${isActive ? "bg-overlay" : ""}`}
              aria-current={isActive ? "true" : undefined}
            >
              <Flag className="w-5 h-auto rounded-[2px]" />
              <span>{NATIVE_NAMES[lng]}</span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
