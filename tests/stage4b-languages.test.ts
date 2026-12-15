import assert from "node:assert/strict";
import test from "node:test";
import { WebsiteConfigSchema, type WebsiteConfig } from "../lib/ai/schema.ts";
import { buildTranslationSourcePayload } from "../lib/ai/translate.ts";
import {
  computeSourceContentHash,
  getVisibleSiteLocales,
  isLanguagePublishable,
  isTranslationOutOfDate,
  resolveLocalizedWebsiteConfig,
} from "../lib/site/languages.ts";
import { formatDisplayDigits } from "../lib/site/numerals.ts";
import { getSiteStrings } from "../lib/site/strings.ts";

function makeBaseConfig(): WebsiteConfig {
  return WebsiteConfigSchema.parse({
    category: "restaurant_cafe",
    template: "modern-cafe",
    theme: { accent: "#F28C28", mode: "light", fontPair: "editorial_serif" },
    seo: {
      title: "District Roasters — Specialty Coffee",
      description: "Neighborhood espresso bar and fresh morning bakes.",
    },
    hero: {
      headline: "Coffee worth the detour",
      subheadline: "Single-origin espresso and courtyard seating.",
      primaryCta: { label: "Call to order", action: "call" },
      imageIndex: 0,
    },
    about: {
      heading: "Our story",
      body: "Roasted daily in small batches with seasonal beans.",
    },
    highlights: [
      {
        label: "Outdoor seating",
        description: "Shaded courtyard tables.",
        evidence: "outdoorSeating: true",
      },
    ],
    services: [
      { name: "Filter Kaapi", description: "Traditional South Indian chicory roast" },
      { name: "Almond Croissant", description: "Baked fresh every morning" },
    ],
    gallery: [0, 1],
    reviews: [0],
    sectionsOrder: [
      "hero",
      "highlights",
      "about",
      "services",
      "gallery",
      "reviews",
      "hours",
      "location",
      "contact",
    ],
    hiddenSections: [],
    needsOwnerInput: [],
  });
}

test("Review gate blocks unreviewed languages from publishing and allows preview", () => {
  const base = makeBaseConfig();
  const withUnreviewed: WebsiteConfig = {
    ...base,
    translations: {
      kn: {
        enabled: true,
        reviewed: false,
        sourceHash: computeSourceContentHash(base),
        heroHeadline: "ಅತ್ಯುತ್ತಮ ಕಾಫಿ",
      },
    },
  };

  assert.equal(isLanguagePublishable(withUnreviewed, "kn"), false);
  assert.deepEqual(getVisibleSiteLocales(withUnreviewed, false), ["en"]);
  assert.deepEqual(getVisibleSiteLocales(withUnreviewed, true), ["en", "kn"]);

  const withReviewed: WebsiteConfig = {
    ...withUnreviewed,
    translations: {
      kn: {
        ...withUnreviewed.translations!.kn!,
        reviewed: true,
      },
    },
  };
  assert.equal(isLanguagePublishable(withReviewed, "kn"), true);
  assert.deepEqual(getVisibleSiteLocales(withReviewed, false), ["en", "kn"]);
});

test("Out-of-date flag triggers when source owner copy changes but not on template switch", () => {
  const base = makeBaseConfig();
  const hash = computeSourceContentHash(base);
  const translated: WebsiteConfig = {
    ...base,
    translations: {
      hi: {
        enabled: true,
        reviewed: true,
        sourceHash: hash,
        translatedAt: 1700000000000,
        heroHeadline: "बेहतरीन कॉफ़ी",
      },
    },
  };

  assert.equal(isTranslationOutOfDate(translated, "hi"), false);

  // Switching template preserves hash -> NOT out of date
  const templateSwitched: WebsiteConfig = {
    ...translated,
    template: "heritage-stay",
  };
  assert.equal(isTranslationOutOfDate(templateSwitched, "hi"), false);

  // Editing source headline marks translation out of date
  const sourceEdited: WebsiteConfig = {
    ...translated,
    hero: { ...translated.hero, headline: "Fresh espresso every morning" },
  };
  assert.equal(isTranslationOutOfDate(sourceEdited, "hi"), true);
});

test("buildTranslationSourcePayload omits dish names and resolveLocalizedWebsiteConfig preserves them", () => {
  const base = makeBaseConfig();
  const sourcePayload = buildTranslationSourcePayload(base);
  assert.equal(JSON.stringify(sourcePayload).includes("Filter Kaapi"), false);
  assert.equal(
    sourcePayload.services[0]?.description,
    "Traditional South Indian chicory roast"
  );

  const translated: WebsiteConfig = {
    ...base,
    translations: {
      kn: {
        enabled: true,
        reviewed: true,
        heroHeadline: "ಪ್ರತಿ ದಿನ ತಾಜಾ ಕಾಫಿ",
        services: [{ description: "ಸಾಂಪ್ರದಾಯಿಕ ದಕ್ಷಿಣ ಭಾರತೀಯ ಕಾಫಿ" }],
      },
    },
  };

  const localized = resolveLocalizedWebsiteConfig(translated, "kn");
  assert.equal(localized.hero.headline, "ಪ್ರತಿ ದಿನ ತಾಜಾ ಕಾಫಿ");
  assert.equal(localized.services[0]?.name, "Filter Kaapi");
  assert.equal(localized.services[0]?.description, "ಸಾಂಪ್ರದಾಯಿಕ ದಕ್ಷಿಣ ಭಾರತೀಯ ಕಾಫಿ");
});

test("Per-template string table returns localized labels and local numerals stay opt-in", () => {
  const knCafe = getSiteStrings("kn", "modern-cafe");
  const hiStay = getSiteStrings("hi", "heritage-stay");
  assert.equal(knCafe.nav.menu, "ಮೆನು");
  assert.equal(knCafe.actions.viewMenu, "ಮೆನು ನೋಡಿ");
  assert.equal(hiStay.nav.menu, "कमरे");
  assert.equal(hiStay.actions.viewMenu, "पूछताछ करें");
  assert.ok(knCafe.defaults.whatsappDefaultMessage.length > 10);

  // Opt-in numerals: OFF by default, converts only when enabled
  assert.equal(formatDisplayDigits("8:30 AM (42)", "kn", false), "8:30 AM (42)");
  assert.equal(formatDisplayDigits("8:30 AM (42)", "kn", true), "೮:೩೦ AM (೪೨)");
  assert.equal(formatDisplayDigits("8:30 AM (42)", "hi", true), "८:३० AM (४२)");
});
