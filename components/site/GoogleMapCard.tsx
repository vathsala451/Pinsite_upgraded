"use client";

import * as React from "react";
import { ExternalLink, MapPin, Navigation } from "lucide-react";
import type { PlaceDetails } from "@/lib/places/types";
import {
  buildDirectionsUrl,
  buildMapsEmbedUrl,
  buildOpenInMapsUrl,
  buildStreetViewEmbedUrl,
} from "@/lib/site/maps";

export interface MapCardTheme {
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
  onAccent: string;
  radiusClass: string;
  btnRadiusClass: string;
}

interface GoogleMapCardProps {
  place: PlaceDetails;
  businessName: string;
  address?: string;
  streetViewEnabled?: boolean;
  embedKeyOverride?: string;
  theme: MapCardTheme;
  heightClass?: string;
  className?: string;
  labels?: {
    openInMaps?: string;
    directions?: string;
    fallbackNotice?: string;
    streetViewTitle?: string;
  };
}

export function GoogleMapCard({
  place,
  businessName,
  address,
  streetViewEnabled = false,
  embedKeyOverride,
  theme,
  heightClass = "h-[280px] sm:h-[320px]",
  className = "",
  labels,
}: GoogleMapCardProps) {
  const openInMapsLabel = labels?.openInMaps || "Open in Google Maps";
  const directionsLabel = labels?.directions || "Directions";
  const fallbackNoticeLabel =
    labels?.fallbackNotice || "Interactive map preview is unavailable right now.";
  const streetViewLabel = labels?.streetViewTitle || "Street View";
  const displayAddress =
    address || place.formattedAddress || place.shortFormattedAddress || "";
  const embedUrl = buildMapsEmbedUrl(place, embedKeyOverride);
  const streetViewUrl = streetViewEnabled
    ? buildStreetViewEmbedUrl(place, embedKeyOverride)
    : null;
  const openInMapsUrl = buildOpenInMapsUrl(place);
  const directionsUrl = buildDirectionsUrl(place);

  const [mapFailed, setMapFailed] = React.useState(false);
  const [streetViewFailed, setStreetViewFailed] = React.useState(false);

  React.useEffect(() => {
    setMapFailed(false);
    setStreetViewFailed(false);
  }, [embedUrl, streetViewUrl]);

  const showInteractiveMap = Boolean(embedUrl) && !mapFailed;
  const showStreetView =
    Boolean(streetViewEnabled) &&
    Boolean(streetViewUrl) &&
    !streetViewFailed &&
    !mapFailed;

  const fallbackHeightClass = heightClass.replace(/\bh-/g, "min-h-");
  const mapTitle = displayAddress
    ? `Google Map showing ${businessName} at ${displayAddress}`
    : `Google Map showing ${businessName}`;

  return (
    <div className={`space-y-4 ${className}`}>
      {showInteractiveMap && embedUrl ? (
        <div
          className={`border overflow-hidden flex flex-col ${theme.radiusClass}`}
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
            color: theme.text,
          }}
        >
          <div className={`relative w-full ${heightClass}`} style={{ backgroundColor: theme.surfaceAlt }}>
            <iframe
              title={mapTitle}
              src={embedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              onError={() => setMapFailed(true)}
              className="w-full h-full border-0 block"
            />
          </div>
          <div
            className="px-4 py-2.5 border-t flex flex-wrap items-center justify-between gap-2 text-xs"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surface,
              color: theme.muted,
            }}
          >
            <span>Map data © Google</span>
            <a
              href={openInMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 font-semibold underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current rounded"
              style={{ color: theme.text }}
            >
              <span>{openInMapsLabel}</span>
            </a>
          </div>
        </div>
      ) : (
        <div
          data-map-fallback="true"
          className={`border flex flex-col justify-between p-6 ${fallbackHeightClass} ${theme.radiusClass}`}
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
            color: theme.text,
          }}
        >
          <div className="space-y-3 min-w-0">
            <div className="flex items-start gap-3">
              <span
                className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border"
                style={{
                  backgroundColor: theme.surfaceAlt,
                  borderColor: theme.border,
                  color: theme.accent,
                }}
              >
                <MapPin className="w-5 h-5" strokeWidth={1.5} />
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-base truncate">{businessName}</p>
                {displayAddress ? (
                  <p
                    className="text-sm leading-relaxed mt-0.5 break-words"
                    style={{ color: theme.muted }}
                  >
                    {displayAddress}
                  </p>
                ) : (
                  <p className="text-sm mt-0.5" style={{ color: theme.muted }}>
                    Location on Google Maps
                  </p>
                )}
              </div>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: theme.muted }}>
              {fallbackNoticeLabel}
            </p>
          </div>

          <div className="pt-4 space-y-2.5">
            <div className="flex flex-wrap gap-2.5">
              <a
                href={openInMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current ${theme.btnRadiusClass}`}
                style={{
                  backgroundColor: theme.accent,
                  color: theme.onAccent,
                }}
              >
                <ExternalLink className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{openInMapsLabel}</span>
              </a>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current ${theme.btnRadiusClass}`}
                style={{
                  borderColor: theme.border,
                  color: theme.text,
                }}
              >
                <Navigation className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{directionsLabel}</span>
              </a>
            </div>
            <p className="text-[11px]" style={{ color: theme.muted }}>
              Google Maps
            </p>
          </div>
        </div>
      )}

      {showStreetView && streetViewUrl && (
        <div
          data-street-view="true"
          className={`border overflow-hidden flex flex-col ${theme.radiusClass}`}
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
            color: theme.text,
          }}
        >
          <div className="relative w-full h-[220px] sm:h-[260px]" style={{ backgroundColor: theme.surfaceAlt }}>
            <iframe
              title={`Google Street View of ${businessName}`}
              src={streetViewUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              onError={() => setStreetViewFailed(true)}
              className="w-full h-full border-0 block"
            />
          </div>
          <div
            className="px-4 py-2 border-t flex items-center justify-between gap-2 text-xs"
            style={{
              borderColor: theme.border,
              backgroundColor: theme.surface,
              color: theme.muted,
            }}
          >
            <span>{streetViewLabel} © Google</span>
            <a
              href={openInMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="font-semibold underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current rounded"
              style={{ color: theme.text }}
            >
              Open in Google Maps
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
