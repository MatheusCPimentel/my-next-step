import type { useT } from "@/i18n/hooks";
import type { Salary, SalaryPeriod } from "@/pages/Board/types";

type Translate = ReturnType<typeof useT>["t"];

export const COMMON_CURRENCIES = [
  "USD",
  "BRL",
  "EUR",
  "GBP",
  "CAD",
  "AUD",
  "MXN",
  "ARS",
  "JPY",
  "CHF",
] as const;

export const SALARY_PERIODS: SalaryPeriod[] = ["year", "month", "hour"];

export function getDefaultCurrency(lang: string): string {
  return lang === "pt" ? "BRL" : "USD";
}

export function getAllCurrencyCodes(): string[] {
  const intlWithSupported = Intl as typeof Intl & {
    supportedValuesOf?: (key: string) => string[];
  };
  if (typeof intlWithSupported.supportedValuesOf === "function") {
    try {
      return intlWithSupported.supportedValuesOf("currency");
    } catch {
      return [...COMMON_CURRENCIES];
    }
  }
  return [...COMMON_CURRENCIES];
}

const displayNamesCache = new Map<string, Intl.DisplayNames>();

export function getCurrencyName(code: string, lang: string): string {
  try {
    let dn = displayNamesCache.get(lang);
    if (!dn) {
      dn = new Intl.DisplayNames([lang], { type: "currency" });
      displayNamesCache.set(lang, dn);
    }
    return dn.of(code) ?? code;
  } catch {
    return code;
  }
}

function formatAmount(amount: number, currency: string, lang: string): string {
  try {
    return new Intl.NumberFormat(lang, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}

export function formatSalary(
  salary: Salary,
  lang: string,
  t: Translate,
): string {
  const period = t(`common:salary.periodSuffix.${salary.period}`, { lng: lang });
  const min = formatAmount(salary.min, salary.currency, lang);

  if (salary.max === null || salary.max === salary.min) {
    return t("common:salary.formatSingle", { amount: min, period, lng: lang });
  }

  const max = formatAmount(salary.max, salary.currency, lang);
  return t("common:salary.formatRange", { min, max, period, lng: lang });
}
