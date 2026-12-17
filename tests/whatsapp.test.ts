import assert from "node:assert/strict";
import test from "node:test";
import { sanitizeWebsiteConfig, WebsiteConfigSchema } from "../lib/ai/schema.ts";
import type { PlaceDetails } from "../lib/places/types.ts";
import {
  DEFAULT_WHATSAPP_MESSAGE,
  buildWhatsAppUrl,
  inferDefaultCountryCode,
  normalizeWhatsAppNumber,
  splitWhatsAppNumber,
} from "../lib/site/whatsapp.ts";
import { getTemplateSample } from "../lib/templates/samples.ts";

test("normalizeWhatsAppNumber normalizes formatted international numbers", () => {
  assert.deepEqual(normalizeWhatsAppNumber("+91 98765 43210"), {
    ok: true,
    digits: "919876543210",
  });
  assert.deepEqual(normalizeWhatsAppNumber("+1 (415) 555-0100"), {
    ok: true,
    digits: "14155550100",
  });
  assert.deepEqual(normalizeWhatsAppNumber("919876543210"), {
    ok: true,
    digits: "919876543210",
  });
});

test("normalizeWhatsAppNumber accepts local numbers only when country code is supplied", () => {
  assert.deepEqual(
    normalizeWhatsAppNumber("98765 43210", { defaultCountryCode: "91" }),
    { ok: true, digits: "919876543210" }
  );
  // Avoid double-prepending if full digits were pasted into local input
  assert.deepEqual(
    normalizeWhatsAppNumber("919876543210", { defaultCountryCode: "91" }),
    { ok: true, digits: "919876543210" }
  );
  // Reject bare local number when no country code is provided
  const bare = normalizeWhatsAppNumber("98765 43210");
  assert.equal(bare.ok, false);
});

test("normalizeWhatsAppNumber rejects letters, leading zeros, too short, and too long", () => {
  for (const bad of [
    "",
    "   ",
    "+91 98765abc10",
    "91-98765+43210",
    "09876543210",
    "+091 98765 43210",
    "+91 1234",
    "+91 1234567890123456",
  ]) {
    const res = normalizeWhatsAppNumber(bad);
    assert.equal(res.ok, false, `Expected rejection for "${bad}"`);
  }

  assert.equal(
    normalizeWhatsAppNumber("09876543210", { defaultCountryCode: "91" }).ok,
    false
  );
});

test("inferDefaultCountryCode and splitWhatsAppNumber handle business phones and legacy values", () => {
  assert.equal(
    inferDefaultCountryCode({ internationalPhoneNumber: "+44 20 7946 0958" }),
    "44"
  );
  assert.equal(
    inferDefaultCountryCode({ internationalPhoneNumber: "+1 415 555 0100" }),
    "1"
  );
  assert.equal(
    inferDefaultCountryCode({ internationalPhoneNumber: "+91 80 4123 4567" }),
    "91"
  );

  assert.deepEqual(splitWhatsAppNumber("+91 98765 43210", "1"), {
    countryCode: "91",
    localNumber: "9876543210",
  });
  assert.deepEqual(splitWhatsAppNumber("6591234567", "91", "65"), {
    countryCode: "65",
    localNumber: "91234567",
  });
});

test("buildWhatsAppUrl builds encoded wa.me URL with no spaces, plus, or leading zeros", () => {
  const defaultUrl = buildWhatsAppUrl("+91 98765 43210");
  assert.equal(
    defaultUrl,
    `https://wa.me/919876543210?text=${encodeURIComponent(DEFAULT_WHATSAPP_MESSAGE)}`
  );
  assert.ok(defaultUrl && !defaultUrl.includes("+") && !defaultUrl.includes(" "));

  const customUrl = buildWhatsAppUrl(
    "98765 43210",
    "Hello! Is there a table at 7pm?",
    { defaultCountryCode: "91" }
  );
  assert.equal(
    customUrl,
    "https://wa.me/919876543210?text=Hello!%20Is%20there%20a%20table%20at%207pm%3F"
  );

  assert.equal(buildWhatsAppUrl("invalid"), null);
  assert.equal(buildWhatsAppUrl("09876543210"), null);
});

test("WebsiteConfigSchema validates WhatsApp numbers and sanitizeWebsiteConfig normalizes digits", () => {
  const sample = getTemplateSample("modern-cafe");
  const place: PlaceDetails = {
    ...sample.place,
    nationalPhoneNumber: "080 4123 4567",
  };

  const invalid = {
    ...sample.config,
    ownerInputs: {
      whatsappEnabled: true,
      whatsappNumber: "98765 43210", // missing country code
    },
  };
  assert.equal(WebsiteConfigSchema.safeParse(invalid).success, false);

  const valid = WebsiteConfigSchema.parse({
    ...sample.config,
    hero: {
      ...sample.config.hero,
      primaryCta: { label: "Chat", action: "whatsapp" },
    },
    ownerInputs: {
      whatsappEnabled: true,
      whatsappCountryCode: "91",
      whatsappNumber: "+91 98765 43210",
      whatsappMessage: "  Hello from Pinsite  ",
    },
  });

  const sanitized = sanitizeWebsiteConfig(valid, place);
  assert.equal(sanitized.ownerInputs?.whatsappNumber, "919876543210");
  assert.equal(sanitized.ownerInputs?.whatsappMessage, "Hello from Pinsite");
  assert.equal(sanitized.hero.primaryCta.action, "whatsapp");

  // Legacy invalid stored number safely falls back primary CTA when sanitized
  const legacyInvalid = {
    ...sample.config,
    hero: {
      ...sample.config.hero,
      primaryCta: { label: "Chat", action: "whatsapp" as const },
    },
    ownerInputs: {
      whatsappEnabled: true,
      whatsappNumber: "bad-number",
    },
  };
  const fallback = sanitizeWebsiteConfig(legacyInvalid, place);
  assert.equal(fallback.hero.primaryCta.action, "call");
});
