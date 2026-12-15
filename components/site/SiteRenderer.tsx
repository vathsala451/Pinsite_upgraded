"use client";

import type { SectionId, WebsiteConfig } from "@/lib/ai/schema";
import type { PlaceDetails } from "@/lib/places/types";
import type { SiteLocale } from "@/lib/site/languages";
import { CategoryMultiPageSite } from "./category/CategoryMultiPageSite";
import { TemplateSite } from "./templates/TemplateSite";
import { RestaurantSite } from "./restaurant/RestaurantSite";
import type { RestaurantPage } from "./restaurant/types";

interface SiteRendererProps {
  place: PlaceDetails;
  config: WebsiteConfig;
  siteSlug?: string;
  /** Only used on /examples/[category] sample design routes, never on real business sites */
  sampleImageUrls?: string[];
  onSelectSection?: (sectionId: SectionId) => void;
  onUploadGalleryClick?: () => void;
  embedded?: boolean;
  activePage?: RestaurantPage;
  basePath?: string;
  previewQuery?: boolean;
  siteLocale?: SiteLocale;
  availableLocales?: SiteLocale[];
  onNavigatePage?: (page: RestaurantPage) => void;
}

export function SiteRenderer({
  place,
  config,
  siteSlug,
  sampleImageUrls,
  onSelectSection,
  onUploadGalleryClick,
  activePage = "home",
  basePath,
  previewQuery,
  siteLocale = "en",
  availableLocales = ["en"],
  onNavigatePage,
}: SiteRendererProps) {
  if (config.template) {
    return (
      <TemplateSite
        place={place}
        config={config}
        siteSlug={siteSlug}
        activePage={activePage}
        basePath={basePath}
        previewQuery={previewQuery}
        siteLocale={siteLocale}
        availableLocales={availableLocales}
        sampleImageUrls={sampleImageUrls}
        onNavigatePage={onNavigatePage}
        onSelectSection={onSelectSection}
        onUploadGalleryClick={onUploadGalleryClick}
      />
    );
  }

  if (config.category === "restaurant_cafe") {
    return (
      <RestaurantSite
        place={place}
        config={config}
        siteSlug={siteSlug}
        activePage={activePage}
        basePath={basePath}
        previewQuery={previewQuery}
        siteLocale={siteLocale}
        availableLocales={availableLocales}
        sampleImageUrls={sampleImageUrls}
        onNavigatePage={onNavigatePage}
        onSelectSection={onSelectSection}
        onUploadGalleryClick={onUploadGalleryClick}
      />
    );
  }

  return (
    <CategoryMultiPageSite
      place={place}
      config={config}
      siteSlug={siteSlug}
      activePage={activePage}
      basePath={basePath}
      previewQuery={previewQuery}
      siteLocale={siteLocale}
      availableLocales={availableLocales}
      sampleImageUrls={sampleImageUrls}
      onNavigatePage={onNavigatePage}
      onSelectSection={onSelectSection}
      onUploadGalleryClick={onUploadGalleryClick}
    />
  );
}
