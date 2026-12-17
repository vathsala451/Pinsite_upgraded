import type {
  CustomSection,
  SectionCopy,
  SiteTranslation,
  WebsiteConfig,
} from "../ai/schema.ts";
import type { PlaceDetails } from "../places/types.ts";

export const SITE_DEFAULT_LOCALE = "en" as const;
export const SITE_ADDITIONAL_LOCALES = ["kn", "hi", "ta", "te", "de", "fr"] as const;
export type SiteAdditionalLocale = (typeof SITE_ADDITIONAL_LOCALES)[number];
export const SITE_LOCALES = [SITE_DEFAULT_LOCALE, ...SITE_ADDITIONAL_LOCALES] as const;
export type SiteLocale = (typeof SITE_LOCALES)[number];

export const SITE_LOCALE_META: Record<
  SiteLocale,
  { native: string; english: string; short: string; hreflang: string }
> = {
  en: { native: "English", english: "English", short: "EN", hreflang: "en" },
  kn: { native: "ಕನ್ನಡ", english: "Kannada", short: "ಕ", hreflang: "kn" },
  hi: { native: "हिन्दी", english: "Hindi", short: "हि", hreflang: "hi" },
  ta: { native: "தமிழ்", english: "Tamil", short: "த", hreflang: "ta" },
  te: { native: "తెలుగు", english: "Telugu", short: "తె", hreflang: "te" },
  de: { native: "Deutsch", english: "German", short: "DE", hreflang: "de" },
  fr: { native: "Français", english: "French", short: "FR", hreflang: "fr" },
};

export function isSiteAdditionalLocale(
  val?: string | null
): val is SiteAdditionalLocale {
  if (!val) return false;
  return (SITE_ADDITIONAL_LOCALES as readonly string[]).includes(
    val.trim().toLowerCase()
  );
}

export function isSiteLocale(val?: string | null): val is SiteLocale {
  if (!val) return false;
  return (SITE_LOCALES as readonly string[]).includes(val.trim().toLowerCase());
}

/**
 * Deterministic FNV-1a 32-bit hash of owner-controlled source English content.
 * Changes whenever headlines, about text, highlights, services, section copy,
 * custom sections, or policies change so existing translations can be flagged
 * "out of date".
 */
export function computeSourceContentHash(config: WebsiteConfig): string {
  const payload = JSON.stringify({
    seo: config.seo,
    hero: {
      headline: config.hero.headline,
      subheadline: config.hero.subheadline,
      ctaLabel: config.hero.primaryCta.label,
    },
    about: config.about,
    highlights: config.highlights.map((h) => ({
      label: h.label,
      description: h.description ?? "",
    })),
    services: config.services.map((s) => ({
      name: s.name,
      description: s.description ?? "",
    })),
    copy: config.copy ?? {},
    customSections: (config.customSections ?? []).map((cs) => ({
      id: cs.id,
      eyebrow: cs.eyebrow ?? "",
      heading: cs.heading,
      body: cs.body ?? "",
      ctaLabel: cs.ctaLabel ?? "",
      items: (cs.items ?? []).map((it) => ({
        title: it.title,
        description: it.description ?? "",
      })),
    })),
    policies: (config.ownerInputs?.policies ?? []).map((p) => ({
      question: p.question,
      answer: p.answer,
    })),
  });

  let hash = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function isTranslationOutOfDate(
  config: WebsiteConfig,
  lang: SiteAdditionalLocale
): boolean {
  const entry = config.translations?.[lang];
  if (!entry || !entry.sourceHash) return false;
  return entry.sourceHash !== computeSourceContentHash(config);
}

/**
 * A non-default language can only be published/served publicly when enabled AND
 * explicitly marked as reviewed by the site owner.
 */
export function isLanguagePublishable(
  config: WebsiteConfig,
  lang: SiteAdditionalLocale
): boolean {
  const entry = config.translations?.[lang];
  return Boolean(entry && entry.enabled && entry.reviewed);
}

/**
 * Lists all active site locales for the language switcher, hreflang, and sitemap.
 * In public mode, only reviewed + enabled languages appear alongside English.
 * In draft preview (?preview=1) mode, all enabled languages appear.
 */
export function getVisibleSiteLocales(
  config: WebsiteConfig,
  includeUnreviewed = false
): SiteLocale[] {
  const list: SiteLocale[] = [SITE_DEFAULT_LOCALE];
  for (const lang of SITE_ADDITIONAL_LOCALES) {
    const entry = config.translations?.[lang];
    if (!entry?.enabled) continue;
    if (includeUnreviewed || entry.reviewed) {
      list.push(lang);
    }
  }
  return list;
}

/**
 * Merges translated owner-controlled fields for `lang` onto `config` without
 * altering Google-sourced data (name, address, reviews, ratings, attributions).
 */
export function resolveLocalizedWebsiteConfig(
  config: WebsiteConfig,
  lang: SiteLocale | string | undefined
): WebsiteConfig {
  if (!lang || lang === SITE_DEFAULT_LOCALE || !isSiteAdditionalLocale(lang)) {
    return config;
  }
  const t: SiteTranslation | undefined = config.translations?.[lang];
  if (!t) return config;

  const mergedCopy: Record<string, SectionCopy> | undefined =
    config.copy || t.copy
      ? (() => {
          const out: Record<string, SectionCopy> = { ...(config.copy ?? {}) };
          for (const [secId, secCopy] of Object.entries(t.copy ?? {})) {
            out[secId] = {
              ...(out[secId] ?? {}),
              ...(secCopy.eyebrow !== undefined ? { eyebrow: secCopy.eyebrow } : {}),
              ...(secCopy.title !== undefined ? { title: secCopy.title } : {}),
              ...(secCopy.body !== undefined ? { body: secCopy.body } : {}),
              ...(secCopy.cta !== undefined ? { cta: secCopy.cta } : {}),
            };
          }
          return out;
        })()
      : undefined;

  const mergedCustom: CustomSection[] | undefined = config.customSections?.map(
    (cs) => {
      const tc = t.customSections?.find((c) => c.id === cs.id);
      if (!tc) return cs;
      return {
        ...cs,
        ...(tc.eyebrow !== undefined ? { eyebrow: tc.eyebrow } : {}),
        heading: tc.heading || cs.heading,
        ...(tc.body !== undefined ? { body: tc.body } : {}),
        ...(tc.ctaLabel !== undefined ? { ctaLabel: tc.ctaLabel } : {}),
        ...(cs.items
          ? {
              items: cs.items.map((item, idx) => {
                const ti = tc.items?.[idx];
                if (!ti) return item;
                return {
                  title: ti.title || item.title,
                  ...(ti.description !== undefined
                    ? { description: ti.description }
                    : item.description !== undefined
                      ? { description: item.description }
                      : {}),
                };
              }),
            }
          : {}),
      };
    }
  );

  return {
    ...config,
    seo: {
      title: t.seoTitle?.trim() || config.seo.title,
      description: t.seoDescription?.trim() || config.seo.description,
    },
    hero: {
      ...config.hero,
      headline: t.heroHeadline?.trim() || config.hero.headline,
      subheadline: t.heroSubheadline?.trim() || config.hero.subheadline,
      primaryCta: {
        ...config.hero.primaryCta,
        label: t.heroPrimaryCtaLabel?.trim() || config.hero.primaryCta.label,
      },
    },
    about: {
      heading: t.aboutHeading?.trim() || config.about.heading,
      body: t.aboutBody?.trim() || config.about.body,
    },
    highlights: config.highlights.map((h, idx) => {
      const th = t.highlights?.[idx];
      if (!th) return h;
      return {
        ...h,
        label: th.label?.trim() || h.label,
        ...(th.description !== undefined
          ? { description: th.description }
          : h.description !== undefined
            ? { description: h.description }
            : {}),
      };
    }),
    services: config.services.map((s, idx) => {
      const ts = t.services?.[idx];
      if (!ts) return s;
      return {
        ...s,
        // Dish/service/brand names stay as owner typed them unless explicitly edited in translation
        name: ts.name?.trim() || s.name,
        ...(ts.description !== undefined
          ? { description: ts.description }
          : s.description !== undefined
            ? { description: s.description }
            : {}),
      };
    }),
    ...(mergedCopy ? { copy: mergedCopy } : {}),
    ...(mergedCustom ? { customSections: mergedCustom } : {}),
    ...(config.ownerInputs
      ? {
          ownerInputs: {
            ...config.ownerInputs,
            ...(t.whatsappMessage !== undefined
              ? { whatsappMessage: t.whatsappMessage }
              : {}),
            ...(config.ownerInputs.policies
              ? {
                  policies: config.ownerInputs.policies.map((p, idx) => {
                    const tp = t.policies?.[idx];
                    if (!tp) return p;
                    return {
                      question: tp.question?.trim() || p.question,
                      answer: tp.answer?.trim() || p.answer,
                    };
                  }),
                }
              : {}),
          },
        }
      : {}),
  };
}

export function resolveLocalizedPlace(
  place: PlaceDetails,
  config: WebsiteConfig,
  lang: SiteLocale | string | undefined
): PlaceDetails {
  if (!lang || lang === SITE_DEFAULT_LOCALE || !isSiteAdditionalLocale(lang)) {
    return place;
  }
  const t = config.translations?.[lang];
  if (!t) return place;

  return {
    ...place,
    ...(t.businessName?.trim()
      ? {
          displayName: {
            ...(place.displayName ?? {}),
            text: t.businessName.trim(),
          },
        }
      : {}),
    ...(t.categoryLabel?.trim()
      ? {
          primaryTypeDisplayName: {
            ...(place.primaryTypeDisplayName ?? {}),
            text: t.categoryLabel.trim(),
          },
        }
      : {}),
    ...(t.formattedAddress?.trim()
      ? { formattedAddress: t.formattedAddress.trim() }
      : {}),
    ...(t.shortAddress?.trim()
      ? { shortFormattedAddress: t.shortAddress.trim() }
      : {}),
    ...(Array.isArray(t.reviews) && Array.isArray(place.reviews)
      ? {
          reviews: place.reviews.map((r, idx) => {
            const tr = t.reviews?.[idx]?.trim();
            if (!tr) return r;
            return {
              ...r,
              ...(r.text ? { text: { ...r.text, text: tr } } : {}),
              ...(r.originalText
                ? { originalText: { ...r.originalText, text: tr } }
                : {}),
            };
          }),
        }
      : {}),
  };
}
