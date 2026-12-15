export type SiteLocale = "en" | "kn" | "hi" | "ta" | "te";

const DIGIT_MAPS: Partial<Record<SiteLocale, string[]>> = {
  kn: ["೦", "೧", "೨", "೩", "೪", "೫", "೬", "೭", "೮", "೯"],
  hi: ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"],
  ta: ["௦", "௧", "௨", "௩", "௪", "௫", "௬", "௭", "௮", "௯"],
  te: ["౦", "౧", "౨", "౩", "౪", "౫", "౬", "౭", "౮", "౯"],
};

/**
 * Converts ASCII digits 0-9 into locale script numerals ONLY when the owner
 * explicitly enables local numerals on the site and the locale has a map.
 */
export function formatDisplayDigits(
  value: string | number,
  locale: string | undefined,
  useLocalNumerals?: boolean
): string {
  const str = String(value);
  if (!useLocalNumerals || !locale) return str;
  const map = DIGIT_MAPS[locale as SiteLocale];
  if (!map) return str;
  return str.replace(/[0-9]/g, (d) => map[Number(d)] ?? d);
}
