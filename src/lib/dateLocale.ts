import { enUS, ptBR, es } from "date-fns/locale";
import type { Locale } from "date-fns";
import i18n from "@/i18n";

export function getDateLocale(): Locale {
  switch (i18n.language) {
    case "pt":
      return ptBR;
    case "es":
      return es;
    case "en":
    default:
      return enUS;
  }
}
