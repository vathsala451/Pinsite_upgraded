"use client";

import * as React from "react";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import type { RestaurantPage } from "@/components/site/restaurant/types";
import type { WebsiteConfig } from "@/lib/ai/schema";
import type { PlaceDetails } from "@/lib/places/types";
import {
  getVisibleSiteLocales,
  resolveLocalizedWebsiteConfig,
  type SiteLocale,
} from "@/lib/site/languages";

interface SitePreviewFrameClientProps {
  place: PlaceDetails;
  initialConfig: WebsiteConfig;
}

export function SitePreviewFrameClient({
  place,
  initialConfig,
}: SitePreviewFrameClientProps) {
  const [config, setConfig] = React.useState<WebsiteConfig>(initialConfig);
  const [activePage, setActivePage] = React.useState<RestaurantPage>("home");
  const [previewLocale, setPreviewLocale] = React.useState<SiteLocale>("en");

  React.useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      const data = event.data as
        | {
            type?: string;
            config?: WebsiteConfig;
            page?: RestaurantPage;
            locale?: SiteLocale;
          }
        | undefined;
      if (!data?.type) return;
      if (data.type === "PINSITE_CONFIG_UPDATE" && data.config) {
        setConfig(data.config);
      } else if (data.type === "PINSITE_SET_PAGE" && data.page) {
        setActivePage(data.page);
      } else if (data.type === "PINSITE_PREVIEW_LOCALE" && data.locale) {
        setPreviewLocale(data.locale);
      }
    }

    window.addEventListener("message", handleMessage);
    window.parent?.postMessage({ type: "PINSITE_PREVIEW_READY" }, window.location.origin);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const localizedConfig = React.useMemo(
    () => resolveLocalizedWebsiteConfig(config, previewLocale),
    [config, previewLocale]
  );
  const availableLocales = React.useMemo(
    () => getVisibleSiteLocales(config, true),
    [config]
  );

  return (
    <SiteRenderer
      place={place}
      config={localizedConfig}
      activePage={activePage}
      siteLocale={previewLocale}
      availableLocales={availableLocales}
      onNavigatePage={(page) => {
        setActivePage(page);
        window.scrollTo({ top: 0 });
        window.parent?.postMessage(
          { type: "PINSITE_PAGE_CHANGE", page },
          window.location.origin
        );
      }}
      onSelectSection={(sectionId) => {
        window.parent?.postMessage(
          { type: "PINSITE_SELECT_SECTION", sectionId },
          window.location.origin
        );
      }}
      onUploadGalleryClick={() => {
        window.parent?.postMessage(
          { type: "PINSITE_UPLOAD_CLICK" },
          window.location.origin
        );
      }}
      embedded
    />
  );
}
