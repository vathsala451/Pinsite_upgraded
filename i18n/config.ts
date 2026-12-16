export const APP_LOCALES = ["en", "kn", "hi", "ta", "te", "de", "fr"] as const;
export type AppLocale = (typeof APP_LOCALES)[number];
export const DEFAULT_APP_LOCALE: AppLocale = "en";
export const LOCALE_COOKIE_NAME = "pinsite_locale";

export const LOCALE_LABELS: Record<
  AppLocale,
  { native: string; english: string; short: string }
> = {
  en: { native: "English", english: "English", short: "EN" },
  kn: { native: "ಕನ್ನಡ", english: "Kannada", short: "ಕ" },
  hi: { native: "हिन्दी", english: "Hindi", short: "हि" },
  ta: { native: "தமிழ்", english: "Tamil", short: "த" },
  te: { native: "తెలుగు", english: "Telugu", short: "తె" },
  de: { native: "Deutsch", english: "German", short: "DE" },
  fr: { native: "Français", english: "French", short: "FR" },
};

export function normalizeAppLocale(val?: string | null): AppLocale {
  if (!val) return DEFAULT_APP_LOCALE;
  const clean = val.trim().toLowerCase().split("-")[0] ?? "";
  return (APP_LOCALES as readonly string[]).includes(clean)
    ? (clean as AppLocale)
    : DEFAULT_APP_LOCALE;
}

export function isSupportedAppLocale(val?: string | null): val is AppLocale {
  if (!val) return false;
  return (APP_LOCALES as readonly string[]).includes(val.trim().toLowerCase());
}
