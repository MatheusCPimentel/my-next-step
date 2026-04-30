export const SUPPORTED_LANGUAGES = ["en", "pt", "es"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const NAMESPACES = [
  "common",
  "board",
  "jobMatch",
  "resumeAnalyzer",
  "levelUp",
  "dashboard",
] as const;

export const DEFAULT_NAMESPACE = "common" as const;
export const FALLBACK_LANGUAGE: SupportedLanguage = "en";
