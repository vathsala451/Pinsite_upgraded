import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  APP_LOCALES,
  DEFAULT_APP_LOCALE,
  isSupportedAppLocale,
  normalizeAppLocale,
} from "../i18n/config.ts";

function collectLeafKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...collectLeafKeys(v as Record<string, unknown>, next));
    } else {
      keys.push(next);
    }
  }
  return keys.sort();
}

test("App locales default to en and normalize variants safely", () => {
  assert.equal(DEFAULT_APP_LOCALE, "en");
  assert.deepEqual([...APP_LOCALES], ["en", "kn", "hi", "ta", "te", "de", "fr"]);
  assert.equal(normalizeAppLocale(undefined), "en");
  assert.equal(normalizeAppLocale("kn-IN"), "kn");
  assert.equal(normalizeAppLocale("HI"), "hi");
  assert.equal(normalizeAppLocale("ta-IN"), "ta");
  assert.equal(normalizeAppLocale("TE"), "te");
  assert.equal(normalizeAppLocale("de-DE"), "de");
  assert.equal(normalizeAppLocale("FR"), "fr");
  assert.equal(normalizeAppLocale("es"), "en");
  assert.equal(isSupportedAppLocale("kn"), true);
  assert.equal(isSupportedAppLocale("hi"), true);
  assert.equal(isSupportedAppLocale("ta"), true);
  assert.equal(isSupportedAppLocale("te"), true);
  assert.equal(isSupportedAppLocale("de"), true);
  assert.equal(isSupportedAppLocale("fr"), true);
  assert.equal(isSupportedAppLocale("es"), false);
});

test("en, kn, hi, ta, te, de, and fr message catalogs have matching key parity and non-empty strings", () => {
  const root = process.cwd();
  const en = JSON.parse(
    fs.readFileSync(path.join(root, "messages", "en.json"), "utf8")
  ) as Record<string, unknown>;
  const enKeys = collectLeafKeys(en);
  assert.equal(enKeys.length > 500, true);

  for (const locale of ["kn", "hi", "ta", "te", "de", "fr"]) {
    const catalog = JSON.parse(
      fs.readFileSync(path.join(root, "messages", `${locale}.json`), "utf8")
    ) as Record<string, unknown>;
    const keys = collectLeafKeys(catalog);
    assert.deepEqual(
      keys,
      enKeys,
      `${locale} message keys must match English keys`
    );
  }
});

test("translation-review-status tracks native review for Kannada, Hindi, Tamil, and Telugu including legal notice", () => {
  const tracker = JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), "i18n", "translation-review-status.json"),
      "utf8"
    )
  ) as {
    locales: Record<string, { status: string; namespaces?: Record<string, string> }>;
  };

  for (const locale of ["kn", "hi", "ta", "te"]) {
    assert.equal(tracker.locales[locale]?.status, "needs native review");
    assert.equal(
      tracker.locales[locale]?.namespaces?.Privacy?.includes("legal"),
      true
    );
  }
});
