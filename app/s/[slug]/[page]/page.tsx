import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import {
  parseRestaurantPage,
  RESTAURANT_PAGE_LABELS,
} from "@/components/site/restaurant/types";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { getCurrentUser } from "@/lib/auth/session";
import {
  isLanguagePublishable,
  isSiteAdditionalLocale,
  resolveLocalizedPlace,
  resolveLocalizedWebsiteConfig,
  SITE_LOCALES,
} from "@/lib/site/languages";
import {
  buildLocalBusinessJsonLd,
  buildSiteMetadata,
  ensureSiteLocaleTranslation,
  loadSiteBySlug,
} from "@/lib/site/loadSite";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; page: string }>;
  searchParams: Promise<{ preview?: string }>;
}): Promise<Metadata> {
  const { slug, page } = await params;
  const { preview } = await searchParams;
  const allowDraft = preview === "1";

  const data = await loadSiteBySlug(slug, allowDraft);
  if (!data) {
    return { title: "Page not found — Pinsite" };
  }
  const viewer = allowDraft ? await getCurrentUser() : null;
  const isOwner = Boolean(viewer && data.site.userId === viewer.id);
  if (data.site.status !== "published" && !isOwner) {
    return { title: "Page not found — Pinsite" };
  }
  const includeUnreviewed = allowDraft && isOwner;

  // 1) Localized home route: /s/{slug}/{lang}
  if (isSiteAdditionalLocale(page)) {
    return buildSiteMetadata(
      slug,
      data.place,
      data.config,
      undefined,
      page,
      "home",
      includeUnreviewed
    );
  }

  // 2) Default English subpage route: /s/{slug}/{page}
  const parsed = parseRestaurantPage(page);
  if (!parsed) {
    return { title: "Page not found — Pinsite" };
  }
  return buildSiteMetadata(
    slug,
    data.place,
    data.config,
    RESTAURANT_PAGE_LABELS[parsed],
    "en",
    parsed,
    includeUnreviewed
  );
}

export default async function PublishedSiteSegmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; page: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug, page } = await params;
  const { preview } = await searchParams;
  const allowDraft = preview === "1";
  const viewer = allowDraft ? await getCurrentUser() : null;

  const data = await loadSiteBySlug(slug, allowDraft);
  if (!data) {
    notFound();
  }
  const isOwner = Boolean(viewer && data.site.userId === viewer.id);
  if (data.site.status !== "published" && !isOwner) {
    notFound();
  }
  const includeUnreviewed = allowDraft && isOwner;
  const availableLocales = [...SITE_LOCALES];

  // 1) Localized home route: /s/{slug}/{lang}
  if (isSiteAdditionalLocale(page)) {
    const configWithTranslation = await ensureSiteLocaleTranslation(
      data.site.id,
      data.config,
      page,
      data.place,
      slug
    );
    const localizedConfig = resolveLocalizedWebsiteConfig(
      configWithTranslation,
      page
    );
    const localizedPlace = resolveLocalizedPlace(
      data.place,
      configWithTranslation,
      page
    );
    const jsonLd = buildLocalBusinessJsonLd(slug, localizedPlace, localizedConfig, page);

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {(data.site.status !== "published" ||
          (includeUnreviewed &&
            Boolean(data.config.translations?.[page]?.enabled) &&
            !isLanguagePublishable(data.config, page))) && (
          <div className="bg-teal-tint border-b border-primary/20 px-4 py-2 text-center text-xs font-medium text-primary-on-tint">
            Preview mode — review &amp; approve this language in the editor before publishing.
          </div>
        )}
        <SiteRenderer
          place={localizedPlace}
          config={localizedConfig}
          siteSlug={slug}
          activePage="home"
          basePath={`/s/${slug}/${page}`}
          previewQuery={allowDraft}
          siteLocale={page}
          availableLocales={availableLocales}
        />
      </>
    );
  }

  // 2) English subpage route: /s/{slug}/{page}
  const parsedPage = parseRestaurantPage(page);
  if (!parsedPage) {
    notFound();
  }
  if (parsedPage === "home") {
    redirect(allowDraft ? `/s/${slug}?preview=1` : `/s/${slug}`);
  }

  const jsonLd = buildLocalBusinessJsonLd(slug, data.place, data.config, "en");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {data.site.status !== "published" && (
        <div className="bg-teal-tint border-b border-primary/20 px-4 py-2 text-center text-xs font-medium text-primary-on-tint">
          Draft preview — publish in the editor to make /s/{slug} active.
        </div>
      )}
      <SiteRenderer
        place={data.place}
        config={data.config}
        siteSlug={slug}
        activePage={parsedPage}
        basePath={`/s/${slug}`}
        previewQuery={allowDraft}
        siteLocale="en"
        availableLocales={availableLocales}
      />
    </>
  );
}
