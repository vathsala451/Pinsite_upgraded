import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { getCurrentUser } from "@/lib/auth/session";
import { getVisibleSiteLocales } from "@/lib/site/languages";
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
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { preview } = await searchParams;
  const allowDraft = preview === "1";
  const data = await loadSiteBySlug(slug, allowDraft);
  if (!data) {
    return { title: "Website not found — Pinsite" };
  }
  const viewer = allowDraft ? await getCurrentUser() : null;
  if (data.site.status !== "published" && data.site.userId !== viewer?.id) {
    return { title: "Website not found — Pinsite" };
  }
  const includeUnreviewed = allowDraft && data.site.userId === viewer?.id;
  return buildSiteMetadata(
    slug,
    data.place,
    data.config,
    undefined,
    "en",
    "home",
    includeUnreviewed
  );
}

export default async function PublishedSitePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const allowDraft = preview === "1";
  const viewer = allowDraft ? await getCurrentUser() : null;

  const data = await loadSiteBySlug(slug, allowDraft);
  if (!data) {
    notFound();
  }
  if (data.site.status !== "published" && data.site.userId !== viewer?.id) {
    notFound();
  }

  const { place, config, site } = data;
  const includeUnreviewed = allowDraft && site.userId === viewer?.id;
  const availableLocales = getVisibleSiteLocales(config, includeUnreviewed);
  const jsonLd = buildLocalBusinessJsonLd(slug, place, config, "en");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {site.status !== "published" && (
        <div className="bg-teal-tint border-b border-primary/20 px-4 py-2 text-center text-xs font-medium text-primary-on-tint">
          Draft preview — publish in the editor to make /s/{slug} active.
        </div>
      )}
      <SiteRenderer
        place={place}
        config={config}
        siteSlug={slug}
        activePage="home"
        basePath={`/s/${slug}`}
        previewQuery={allowDraft}
        siteLocale="en"
        availableLocales={availableLocales}
      />
    </>
  );
}
