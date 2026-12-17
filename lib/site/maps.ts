import type { PlaceDetails } from "../places/types.ts";

/**
 * Returns true if `placeId` looks like a real Google Places ID rather than a
 * synthetic `sample-*` template preview ID.
 */
export function isRealPlaceId(placeId?: string | null): boolean {
  return Boolean(
    placeId && !placeId.startsWith("sample-") && /^[A-Za-z0-9_-]{8,}$/.test(placeId)
  );
}

/**
 * Builds the Google Maps Directions URL (`https://www.google.com/maps/dir/?api=1&...`)
 * so clicking "Directions" opens turn-by-turn navigation in the Maps app on phones.
 */
export function buildDirectionsUrl(place: PlaceDetails): string {
  const destination =
    place.formattedAddress ||
    place.shortFormattedAddress ||
    (place.location
      ? `${place.location.latitude},${place.location.longitude}`
      : place.displayName?.text || "");

  const params = new URLSearchParams({ api: "1" });
  if (destination) {
    params.set("destination", destination);
  }
  if (isRealPlaceId(place.id)) {
    params.set("destination_place_id", place.id);
  }

  if (!destination && !isRealPlaceId(place.id)) {
    return "https://www.google.com/maps";
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/**
 * Builds the "Open in Google Maps" URL, preferring the listing's official
 * `googleMapsUri` from Google Places and falling back to a Maps search URL.
 */
export function buildOpenInMapsUrl(place: PlaceDetails): string {
  if (place.googleMapsUri) return place.googleMapsUri;
  const query =
    [place.displayName?.text, place.formattedAddress || place.shortFormattedAddress]
      .filter(Boolean)
      .join(", ") ||
    (place.location ? `${place.location.latitude},${place.location.longitude}` : "");
  const params = new URLSearchParams({ api: "1" });
  if (query) params.set("query", query);
  if (isRealPlaceId(place.id)) params.set("query_place_id", place.id);
  return query || isRealPlaceId(place.id)
    ? `https://www.google.com/maps/search/?${params.toString()}`
    : "https://www.google.com/maps";
}

/**
 * Builds an official Google Maps Embed API v1 `place` URL using only the
 * browser-safe `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` (never `GOOGLE_PLACES_API_KEY`).
 * Returns `null` when the embed key is missing or no usable location exists.
 */
export function buildMapsEmbedUrl(
  place: PlaceDetails,
  embedKey?: string
): string | null {
  const key = (
    embedKey ??
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY ??
    ""
  ).trim();
  if (!key) return null;

  const params = new URLSearchParams({ key });
  if (isRealPlaceId(place.id)) {
    params.set("q", `place_id:${place.id}`);
  } else {
    const label = [
      place.displayName?.text,
      place.formattedAddress || place.shortFormattedAddress,
    ]
      .filter(Boolean)
      .join(", ");
    if (label) {
      params.set("q", label);
      if (place.location) {
        params.set("center", `${place.location.latitude},${place.location.longitude}`);
        params.set("zoom", "16");
      }
    } else if (place.location) {
      params.set("q", `${place.location.latitude},${place.location.longitude}`);
    } else {
      return null;
    }
  }

  return `https://www.google.com/maps/embed/v1/place?${params.toString()}`;
}

/**
 * Builds an official Google Maps Embed API v1 `streetview` URL for the place's
 * coordinates. Returns `null` when the key or coordinates are missing.
 */
export function buildStreetViewEmbedUrl(
  place: PlaceDetails,
  embedKey?: string
): string | null {
  const key = (
    embedKey ??
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY ??
    ""
  ).trim();
  if (!key || !place.location) return null;

  const { latitude, longitude } = place.location;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

  const params = new URLSearchParams({
    key,
    location: `${latitude},${longitude}`,
  });
  return `https://www.google.com/maps/embed/v1/streetview?${params.toString()}`;
}
