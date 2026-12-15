import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import {
  parseRestaurantPage,
  RESTAURANT_PAGE_LABELS,
} from "@/components/site/restaurant/types";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getVisibleSiteLocales,
  isLanguagePublishable,
  isSiteAdditionalLocale,
  resolveLocalizedWebsiteConfig,
} from "@/lib/site/languages";
import {
  buildLocalBusinessJsonLd,
  buildSiteMetadata,
  loadSiteBySlug,
} from "@/lib/site/loadSite";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; page: string; subpage: string }>;
  searchParams: Promise<{ preview?: string }>;
}): Promise<Metadata> {
  const { slug, page, subpage } = await params;
  const { preview } = await searchParams;
  const allowDraft = preview === "1";

  if (!isSiteAdditionalLocale(page)) {
    return { title: "Page not found — Pinsite" };
  }
  const parsed = parseRestaurantPage(subpage);
  const data = await loadSiteBySlug(slug, allowDraft);
  if (!data || !parsed) {
    return { title: "Page not found — Pinsite" };
  }

  const viewer = allowDraft ? await getCurrentUser() : null;
  const isOwner = Boolean(viewer && data.site.userId === viewer.id);
  if (data.site.status !== "published" && !isOwner) {
    return { title: "Page not found — Pinsite" };
  }
  const includeUnreviewed = allowDraft && isOwner;
  if (!isLanguagePublishable(data.config, page) && !includeUnreviewed) {
    return { title: "Page not found — Pinsite" };
  }

  return buildSiteMetadata(
    slug,
    data.place,
    data.config,
    RESTAURANT_PAGE_LABELS[parsed],
    page,
    parsed,
    includeUnreviewed
  );
}

export default async function PublishedLocalizedSiteSubPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; page: string; subpage: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug, page, subpage } = await params;
  const { preview } = await searchParams;
  const allowDraft = preview === "1";

  if (!isSiteAdditionalLocale(page)) {
    notFound();
  }
  const parsedPage = parseRestaurantPage(subpage);
  if (!parsedPage) {
    notFound();
  }
  if (parsedPage === "home") {
    redirect(allowDraft ? `/s/${slug}/${page}?preview=1` : `/s/${slug}/${page}`);
  }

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
  if (!isLanguagePublishable(data.config, page) && !includeUnreviewed) {
    notFound();
  }

  const localizedConfig = resolveLocalizedWebsiteConfig(data.config, page);
  const availableLocales = getVisibleSiteLocales(data.config, includeUnreviewed);
  const jsonLd = buildLocalBusinessJsonLd(slug, data.place, localizedConfig, page);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {(data.site.status !== "published" || !isLanguagePublishable(data.config, page)) && (
        <div className="bg-teal-tint border-b border-primary/20 px-4 py-2 text-center text-xs font-medium text-primary-on-tint">
          Preview mode — review &amp; approve this language in the editor before publishing.
        </div>
      )}
      <SiteRenderer
        place={data.place}
        config={localizedConfig}
        siteSlug={slug}
        activePage={parsedPage}
        basePath={`/s/${slug}/${page}`}
        previewQuery={allowDraft}
        siteLocale={page}
        availableLocales={availableLocales}
      />
    </>
  );
}
