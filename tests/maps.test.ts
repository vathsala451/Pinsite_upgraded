import assert from "node:assert/strict";
import test from "node:test";
import { WebsiteConfigSchema } from "../lib/ai/schema.ts";
import type { PlaceDetails } from "../lib/places/types.ts";
import {
  buildDirectionsUrl,
  buildMapsEmbedUrl,
  buildOpenInMapsUrl,
  buildStreetViewEmbedUrl,
  isRealPlaceId,
} from "../lib/site/maps.ts";
import { getTemplateSample } from "../lib/templates/samples.ts";

test("isRealPlaceId distinguishes real Google Place IDs from sample IDs", () => {
  assert.equal(isRealPlaceId("ChIJN1t_tDeuEmsRUsoyG83frY4"), true);
  assert.equal(isRealPlaceId("sample-modern-cafe"), false);
  assert.equal(isRealPlaceId(""), false);
  assert.equal(isRealPlaceId(undefined), false);
});

test("buildDirectionsUrl builds Google Maps dir URL with destination and destination_place_id", () => {
  const realPlace: PlaceDetails = {
    id: "ChIJN1t_tDeuEmsRUsoyG83frY4",
    displayName: { text: "District Roasters" },
    formattedAddress: "100 Feet Road, Indiranagar, Bengaluru 560038",
    googleMapsUri: "https://maps.google.com/?cid=12345",
    location: { latitude: 12.9784, longitude: 77.6408 },
  };

  const url = new URL(buildDirectionsUrl(realPlace));
  assert.equal(url.origin + url.pathname, "https://www.google.com/maps/dir/");
  assert.equal(url.searchParams.get("api"), "1");
  assert.equal(
    url.searchParams.get("destination"),
    "100 Feet Road, Indiranagar, Bengaluru 560038"
  );
  assert.equal(
    url.searchParams.get("destination_place_id"),
    "ChIJN1t_tDeuEmsRUsoyG83frY4"
  );

  // Sample place omits synthetic sample-* ID from destination_place_id
  const samplePlace: PlaceDetails = {
    ...realPlace,
    id: "sample-modern-cafe",
  };
  const sampleDir = new URL(buildDirectionsUrl(samplePlace));
  assert.equal(sampleDir.searchParams.get("destination_place_id"), null);
  assert.equal(
    sampleDir.searchParams.get("destination"),
    "100 Feet Road, Indiranagar, Bengaluru 560038"
  );
});

test("buildOpenInMapsUrl prefers googleMapsUri and falls back to search URL", () => {
  assert.equal(
    buildOpenInMapsUrl({
      id: "ChIJN1t_tDeuEmsRUsoyG83frY4",
      googleMapsUri: "https://maps.google.com/?cid=999",
    }),
    "https://maps.google.com/?cid=999"
  );

  const fallback = new URL(
    buildOpenInMapsUrl({
      id: "ChIJN1t_tDeuEmsRUsoyG83frY4",
      displayName: { text: "Cafe" },
      formattedAddress: "MG Road, Bengaluru",
    })
  );
  assert.equal(
    fallback.origin + fallback.pathname,
    "https://www.google.com/maps/search/"
  );
  assert.equal(
    fallback.searchParams.get("query_place_id"),
    "ChIJN1t_tDeuEmsRUsoyG83frY4"
  );
});

test("buildMapsEmbedUrl uses Maps Embed API v1 place mode with place_id or fallback query, and returns null when key missing", () => {
  const realPlace: PlaceDetails = {
    id: "ChIJN1t_tDeuEmsRUsoyG83frY4",
    displayName: { text: "District Roasters" },
    formattedAddress: "100 Feet Road, Indiranagar, Bengaluru 560038",
    location: { latitude: 12.9784, longitude: 77.6408 },
  };

  assert.equal(buildMapsEmbedUrl(realPlace, ""), null);

  const realEmbed = new URL(buildMapsEmbedUrl(realPlace, "test-embed-key")!);
  assert.equal(
    realEmbed.origin + realEmbed.pathname,
    "https://www.google.com/maps/embed/v1/place"
  );
  assert.equal(realEmbed.searchParams.get("key"), "test-embed-key");
  assert.equal(
    realEmbed.searchParams.get("q"),
    "place_id:ChIJN1t_tDeuEmsRUsoyG83frY4"
  );

  const samplePlace: PlaceDetails = {
    ...realPlace,
    id: "sample-modern-cafe",
  };
  const sampleEmbed = new URL(buildMapsEmbedUrl(samplePlace, "test-embed-key")!);
  assert.equal(
    sampleEmbed.searchParams.get("q"),
    "District Roasters, 100 Feet Road, Indiranagar, Bengaluru 560038"
  );
  assert.equal(sampleEmbed.searchParams.get("center"), "12.9784,77.6408");
});

test("buildStreetViewEmbedUrl requires embed key and coordinates", () => {
  const place: PlaceDetails = {
    id: "ChIJN1t_tDeuEmsRUsoyG83frY4",
    location: { latitude: 12.9784, longitude: 77.6408 },
  };

  assert.equal(buildStreetViewEmbedUrl(place, ""), null);
  assert.equal(
    buildStreetViewEmbedUrl({ id: "ChIJN1t_tDeuEmsRUsoyG83frY4" }, "test-embed-key"),
    null
  );

  const sv = new URL(buildStreetViewEmbedUrl(place, "test-embed-key")!);
  assert.equal(
    sv.origin + sv.pathname,
    "https://www.google.com/maps/embed/v1/streetview"
  );
  assert.equal(sv.searchParams.get("location"), "12.9784,77.6408");
  assert.equal(sv.searchParams.get("key"), "test-embed-key");
});

test("WebsiteConfigSchema supports optional streetViewEnabled in ownerInputs (off by default)", () => {
  const sample = getTemplateSample("modern-cafe").config;
  assert.equal(sample.ownerInputs?.streetViewEnabled, undefined);

  const parsed = WebsiteConfigSchema.parse({
    ...sample,
    ownerInputs: {
      ...sample.ownerInputs,
      streetViewEnabled: true,
    },
  });
  assert.equal(parsed.ownerInputs?.streetViewEnabled, true);
});
