export const DEFAULT_WHATSAPP_MESSAGE =
  "Hi, I found you on Google and would like to know more.";

export interface CountryCodeOption {
  code: string;
  label: string;
}

export const WHATSAPP_COUNTRY_CODES: CountryCodeOption[] = [
  { code: "91", label: "IN +91" },
  { code: "1", label: "US/CA +1" },
  { code: "44", label: "UK +44" },
  { code: "971", label: "AE +971" },
  { code: "65", label: "SG +65" },
  { code: "61", label: "AU +61" },
  { code: "49", label: "DE +49" },
  { code: "33", label: "FR +33" },
  { code: "966", label: "SA +966" },
  { code: "60", label: "MY +60" },
  { code: "81", label: "JP +81" },
  { code: "39", label: "IT +39" },
  { code: "34", label: "ES +34" },
  { code: "31", label: "NL +31" },
  { code: "41", label: "CH +41" },
  { code: "64", label: "NZ +64" },
  { code: "27", label: "ZA +27" },
  { code: "55", label: "BR +55" },
  { code: "52", label: "MX +52" },
  { code: "62", label: "ID +62" },
  { code: "66", label: "TH +66" },
  { code: "82", label: "KR +82" },
  { code: "852", label: "HK +852" },
  { code: "92", label: "PK +92" },
  { code: "880", label: "BD +880" },
  { code: "94", label: "LK +94" },
  { code: "977", label: "NP +977" },
];

const SORTED_COUNTRY_CODES = [...WHATSAPP_COUNTRY_CODES]
  .map((c) => c.code)
  .sort((a, b) => b.length - a.length);

export type WhatsAppValidationResult =
  | { ok: true; digits: string }
  | { ok: false; error: string };

/**
 * Infers the default country calling code (digits only, e.g. "91") from a
 * Google Places phone number or formatted address, falling back to "91".
 */
export function inferDefaultCountryCode(place?: {
  internationalPhoneNumber?: string;
  nationalPhoneNumber?: string;
  formattedAddress?: string;
}): string {
  const intl = (
    place?.internationalPhoneNumber ||
    (place?.nationalPhoneNumber?.trim().startsWith("+")
      ? place.nationalPhoneNumber
      : "") ||
    ""
  ).trim();

  if (intl.startsWith("+")) {
    const digits = intl.slice(1).replace(/[^\d]/g, "");
    const matched = SORTED_COUNTRY_CODES.find((code) => digits.startsWith(code));
    if (matched) return matched;
  }

  const addr = (place?.formattedAddress || "").toLowerCase();
  if (addr.includes("united states") || addr.includes("usa") || addr.includes("canada")) {
    return "1";
  }
  if (addr.includes("united kingdom") || addr.includes("uk")) {
    return "44";
  }
  if (addr.includes("united arab emirates") || addr.includes("dubai")) {
    return "971";
  }
  if (addr.includes("singapore")) {
    return "65";
  }
  if (addr.includes("australia")) {
    return "61";
  }

  return "91";
}

/**
 * Splits a stored or typed WhatsApp number into `{ countryCode, localNumber }`
 * for the editor's country-code selector + number field.
 */
export function splitWhatsAppNumber(
  raw: string | undefined | null,
  fallbackCountryCode = "91",
  storedCountryCode?: string | null
): { countryCode: string; localNumber: string } {
  const trimmed = (raw ?? "").trim();
  const cleanFallback = fallbackCountryCode.replace(/[^\d]/g, "") || "91";
  if (!trimmed) {
    return { countryCode: cleanFallback, localNumber: "" };
  }

  const cleanStoredCc = (storedCountryCode ?? "").replace(/[^\d]/g, "");
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/[^\d]/g, "");

  if (hasPlus && digits) {
    const matched = SORTED_COUNTRY_CODES.find(
      (code) => digits.startsWith(code) && digits.length - code.length >= 6
    );
    if (matched) {
      return {
        countryCode: matched,
        localNumber: digits.slice(matched.length),
      };
    }
    return { countryCode: cleanFallback, localNumber: trimmed };
  }

  if (cleanStoredCc && digits.startsWith(cleanStoredCc) && digits.length - cleanStoredCc.length >= 6) {
    return {
      countryCode: cleanStoredCc,
      localNumber: digits.slice(cleanStoredCc.length),
    };
  }

  if (digits.length >= 11) {
    const matched = SORTED_COUNTRY_CODES.find(
      (code) => digits.startsWith(code) && digits.length - code.length >= 7
    );
    if (matched) {
      return {
        countryCode: matched,
        localNumber: digits.slice(matched.length),
      };
    }
  }

  return { countryCode: cleanStoredCc || cleanFallback, localNumber: trimmed };
}

/**
 * Normalizes and validates a WhatsApp number to international digits only
 * (no "+", spaces, or leading zeros).
 *
 * When `defaultCountryCode` is omitted (strict validation on stored/API values),
 * numbers without a leading "+" must be at least 11 digits (unless
 * `storedCountryCode` matches the prefix for 10-digit international formats
 * such as +65).
 */
export function normalizeWhatsAppNumber(
  raw: string | undefined | null,
  options?: {
    defaultCountryCode?: string;
    storedCountryCode?: string;
  }
): WhatsAppValidationResult {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) {
    return { ok: false, error: "Enter a WhatsApp number with country code." };
  }

  if (/[a-zA-Z]/.test(trimmed)) {
    return { ok: false, error: "WhatsApp number cannot contain letters." };
  }

  if (/[^0-9+\s().-]/.test(trimmed)) {
    return { ok: false, error: "WhatsApp number contains invalid characters." };
  }

  const plusMatches = trimmed.match(/\+/g);
  if (plusMatches && (plusMatches.length > 1 || !trimmed.startsWith("+"))) {
    return { ok: false, error: "Place '+' only at the start of the country code." };
  }

  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/[^\d]/g, "");

  if (!digits) {
    return { ok: false, error: "Enter a WhatsApp number with country code." };
  }

  if (digits.startsWith("0")) {
    return {
      ok: false,
      error: "Remove leading zeros and include your country code (for example +91 98765 43210).",
    };
  }

  if (hasPlus) {
    if (digits.length < 8) {
      return {
        ok: false,
        error: "WhatsApp number is too short. Include the full country code and number.",
      };
    }
    if (digits.length > 15) {
      return {
        ok: false,
        error: "WhatsApp number is too long (maximum 15 digits).",
      };
    }
    return { ok: true, digits };
  }

  const fallbackCc = options?.defaultCountryCode?.replace(/[^\d]/g, "") || "";
  if (fallbackCc && !fallbackCc.startsWith("0")) {
    if (digits.length < 6) {
      return {
        ok: false,
        error: "WhatsApp number is too short.",
      };
    }

    // If the user pasted full digits including the selected country code (e.g. 919876543210)
    const alreadyHasCc =
      digits.startsWith(fallbackCc) &&
      digits.length >= 11 &&
      digits.length <= 15 &&
      digits.length - fallbackCc.length >= 8;

    const combined = alreadyHasCc ? digits : `${fallbackCc}${digits}`;
    if (combined.length < 8) {
      return {
        ok: false,
        error: "WhatsApp number is too short. Include the full number.",
      };
    }
    if (combined.length > 15) {
      return {
        ok: false,
        error: "WhatsApp number is too long (maximum 15 digits including country code).",
      };
    }
    return { ok: true, digits: combined };
  }

  // Strict check for stored / raw input without country selector
  const storedCc = options?.storedCountryCode?.replace(/[^\d]/g, "") || "";
  const matchesStoredCc =
    Boolean(storedCc) &&
    digits.startsWith(storedCc) &&
    digits.length >= 8 &&
    digits.length - storedCc.length >= 6;

  if (!matchesStoredCc && digits.length < 11) {
    return {
      ok: false,
      error: "Include a country code (for example +91 98765 43210).",
    };
  }

  if (digits.length > 15) {
    return {
      ok: false,
      error: "WhatsApp number is too long (maximum 15 digits).",
    };
  }

  return { ok: true, digits };
}

/**
 * Builds a validated click-to-chat URL (`https://wa.me/<digits>?text=<encoded>`),
 * or returns `null` if the number is missing or invalid.
 */
export function buildWhatsAppUrl(
  rawNumber: string | undefined | null,
  message?: string | null,
  options?: {
    defaultCountryCode?: string;
    storedCountryCode?: string;
  }
): string | null {
  const res = normalizeWhatsAppNumber(rawNumber, options);
  if (!res.ok) return null;
  const text = (message ?? "").trim() || DEFAULT_WHATSAPP_MESSAGE;
  return `https://wa.me/${res.digits}?text=${encodeURIComponent(text)}`;
}
