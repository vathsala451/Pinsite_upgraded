import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import type { WebsiteConfig } from "@/lib/ai/schema";
import { translateWebsiteOwnerContent } from "@/lib/ai/translate";
import { db, ensureDbReady } from "@/lib/db";
import { places, sites } from "@/lib/db/schema";
import { getEnvStatus } from "@/lib/env";
import { PLACE_CACHE_TTL_MS } from "@/lib/places/config";
import { getPlaceDetails } from "@/lib/places/details";
import type { PlaceDetails } from "@/lib/places/types";
import {
  getVisibleSiteLocales,
  resolveLocalizedWebsiteConfig,
  SITE_LOCALE_META,
  type SiteAdditionalLocale,
  type SiteLocale,
} from "@/lib/site/languages";

const inflightTranslations = new Map<string, Promise<WebsiteConfig>>();

export async function ensureSiteLocaleTranslation(
  siteId: string,
  config: WebsiteConfig,
  lang: SiteAdditionalLocale,
  place?: PlaceDetails
): Promise<WebsiteConfig> {
  const existingEntry = config.translations?.[lang];
  const needsPlaceFields = Boolean(place && !existingEntry?.businessName);
  if (existingEntry && !needsPlaceFields) {
    return config;
  }
  const env = getEnvStatus();
  if (!env.openAiConfigured && !env.geminiConfigured) {
    return config;
  }

  const key = `${siteId}:${lang}`;
  const existing = inflightTranslations.get(key);
  if (existing) {
    return existing;
  }

  const promise = (async () => {
    try {
      const { translation } = await translateWebsiteOwnerContent({
        config,
        place,
        targetLocale: lang,
        siteId,
      });
      const updatedConfig: WebsiteConfig = {
        ...config,
        translations: {
          ...(config.translations ?? {}),
          [lang]: {
            ...translation,
            enabled: true,
          },
        },
      };
      await ensureDbReady();
      await db
        .update(sites)
        .set({ config: updatedConfig, updatedAt: Date.now() })
        .where(eq(sites.id, siteId));
      return updatedConfig;
    } catch (err) {
      console.warn(
        `[Pinsite translate] Auto-translation failed for siteId=${siteId} lang=${lang}:`,
        err instanceof Error ? err.message : String(err)
      );
      return config;
    } finally {
      inflightTranslations.delete(key);
    }
  })();

  inflightTranslations.set(key, promise);
  return promise;
}

export async function loadSiteBySlug(slug: string, allowDraft: boolean) {
  getEnvStatus();
  await ensureDbReady();
  const rows = await db
    .select()
    .from(sites)
    .where(eq(sites.slug, slug))
    .limit(1);
  const site = rows[0];
  if (!site) return null;
  if (site.status !== "published" && !allowDraft) return null;

  const placeRows = await db
    .select()
    .from(places)
    .where(eq(places.placeId, site.placeId))
    .limit(1);
  const placeRow = placeRows[0];
  const place = (placeRow?.rawDetails ?? { id: site.placeId }) as PlaceDetails;

  if (placeRow && Date.now() - placeRow.fetchedAt > PLACE_CACHE_TTL_MS) {
    void getPlaceDetails(site.placeId, { forceRefresh: true }).catch(() => {
      // keep last good copy if refresh fails
    });
  }

  return {
    site,
    place,
    config: site.config as WebsiteConfig,
  };
}

export function buildSiteMetadata(
  slug: string,
  place: PlaceDetails,
  config: WebsiteConfig,
  pageSuffix?: string,
  siteLocale: SiteLocale = "en",
  subpageSlug?: string,
  includeUnreviewed = false
): Metadata {
  const localized = resolveLocalizedWebsiteConfig(config, siteLocale);
  const baseTitle = localized.seo.title || place.displayName?.text || slug;
  const title = pageSuffix ? `${pageSuffix} — ${baseTitle}` : baseTitle;
  const description = localized.seo.description;
  const env = getEnvStatus();
  const baseAppUrl = env.appUrl.replace(/\/+$/, "");

  const buildUrlForLocale = (loc: SiteLocale) => {
    const locPrefix = loc === "en" ? `/s/${slug}` : `/s/${slug}/${loc}`;
    const pagePart =
      subpageSlug && subpageSlug !== "home" ? `/${subpageSlug}` : "";
    return `${baseAppUrl}${locPrefix}${pagePart}`;
  };

  const canonical = buildUrlForLocale(siteLocale);
  const visibleLocales = getVisibleSiteLocales(config, includeUnreviewed);
  const languages: Record<string, string> = {};
  for (const loc of visibleLocales) {
    languages[SITE_LOCALE_META[loc].hreflang] = buildUrlForLocale(loc);
  }

  return {
    title,
    description,
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
    },
  };
}

export function buildLocalBusinessJsonLd(
  slug: string,
  place: PlaceDetails,
  config: WebsiteConfig,
  siteLocale: SiteLocale = "en"
): Record<string, unknown> {
  const localized = resolveLocalizedWebsiteConfig(config, siteLocale);
  const env = getEnvStatus();
  const url =
    siteLocale === "en"
      ? `${env.appUrl.replace(/\/+$/, "")}/s/${slug}`
      : `${env.appUrl.replace(/\/+$/, "")}/s/${slug}/${siteLocale}`;

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: place.displayName?.text || config.seo.title,
    description: localized.seo.description,
    url,
  };

  if (place.formattedAddress) {
    jsonLd.address = place.formattedAddress;
  }
  if (place.nationalPhoneNumber || place.internationalPhoneNumber) {
    jsonLd.telephone =
      place.internationalPhoneNumber || place.nationalPhoneNumber;
  }
  if (place.location) {
    jsonLd.geo = {
      "@type": "GeoCoordinates",
      latitude: place.location.latitude,
      longitude: place.location.longitude,
    };
  }
  if (
    typeof place.rating === "number" &&
    typeof place.userRatingCount === "number"
  ) {
    jsonLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: place.rating,
      reviewCount: place.userRatingCount,
    };
  }

  return jsonLd;
}
