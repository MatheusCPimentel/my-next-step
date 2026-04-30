import { useT } from "@/i18n/hooks";
import {
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from "@/i18n/config";

interface LanguageSwitcherProps {
  collapsed: boolean;
}

const FLAGS: Record<SupportedLanguage, string> = {
  en: "🇺🇸",
  pt: "🇧🇷",
  es: "🇪🇸",
};

export function LanguageSwitcher({ collapsed }: LanguageSwitcherProps) {
  const { t, i18n } = useT();

  const current = (
    SUPPORTED_LANGUAGES.includes(i18n.resolvedLanguage as SupportedLanguage)
      ? i18n.resolvedLanguage
      : "en"
  ) as SupportedLanguage;

  const ariaLabelFor = (lng: SupportedLanguage) => {
    if (lng === "en") return t("language.english");
    if (lng === "pt") return t("language.portuguese");
    return t("language.spanish");
  };

  const isComingSoon = (lng: SupportedLanguage) => lng === "es";

  if (collapsed) {
    const next =
      SUPPORTED_LANGUAGES[
        (SUPPORTED_LANGUAGES.indexOf(current) + 1) % SUPPORTED_LANGUAGES.length
      ];

    return (
      <button
        type="button"
        onClick={() => void i18n.changeLanguage(next)}
        aria-label={t("action.switchLanguage")}
        className="w-full bg-transparent border-0 cursor-pointer p-0"
      >
        <div className="flex items-center h-10 rounded transition-colors hover:bg-overlay">
          <div className="w-10 h-10 flex items-center justify-center shrink-0 mx-auto text-base leading-none">
            {FLAGS[current]}
          </div>
        </div>
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label={t("action.switchLanguage")}
      className="flex items-center justify-center gap-1 h-10"
    >
      {SUPPORTED_LANGUAGES.map((lng) => {
        const isActive = lng === current;
        const muted = isComingSoon(lng);
        return (
          <button
            key={lng}
            type="button"
            onClick={() => void i18n.changeLanguage(lng)}
            aria-label={ariaLabelFor(lng)}
            aria-pressed={isActive}
            className={`w-9 h-9 flex items-center justify-center rounded bg-transparent border-0 cursor-pointer text-base leading-none transition-colors hover:bg-overlay ${
              isActive ? "bg-overlay ring-1 ring-border-hover" : ""
            } ${muted && !isActive ? "opacity-60" : ""}`}
          >
            {FLAGS[lng]}
          </button>
        );
      })}
    </div>
  );
}
