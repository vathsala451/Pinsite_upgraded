import { eq } from "drizzle-orm";
import type { MetadataRoute } from "next";
import type { WebsiteConfig } from "@/lib/ai/schema";
import { db, ensureDbReady } from "@/lib/db";
import { sites } from "@/lib/db/schema";
import { getEnvStatus } from "@/lib/env";
import {
  getVisibleSiteLocales,
  SITE_LOCALE_META,
} from "@/lib/site/languages";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await ensureDbReady();
  const env = getEnvStatus();
  const base = env.appUrl.replace(/\/+$/, "");

  const published = await db
    .select({
      slug: sites.slug,
      config: sites.config,
      updatedAt: sites.updatedAt,
    })
    .from(sites)
    .where(eq(sites.status, "published"));

  const entries: MetadataRoute.Sitemap = [
    {
      url: base,
      lastModified: new Date(),
    },
  ];

  for (const s of published) {
    const visibleLocales = getVisibleSiteLocales(
      s.config as WebsiteConfig,
      false
    );
    const languages: Record<string, string> = {};
    for (const loc of visibleLocales) {
      languages[SITE_LOCALE_META[loc].hreflang] =
        loc === "en" ? `${base}/s/${s.slug}` : `${base}/s/${s.slug}/${loc}`;
    }

    for (const loc of visibleLocales) {
      entries.push({
        url:
          loc === "en" ? `${base}/s/${s.slug}` : `${base}/s/${s.slug}/${loc}`,
        lastModified: new Date(s.updatedAt),
        ...(visibleLocales.length > 1 ? { alternates: { languages } } : {}),
      });
    }
  }

  return entries;
}
