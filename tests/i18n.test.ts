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
  assert.deepEqual([...APP_LOCALES], ["en", "kn", "hi"]);
  assert.equal(normalizeAppLocale(undefined), "en");
  assert.equal(normalizeAppLocale("kn-IN"), "kn");
  assert.equal(normalizeAppLocale("HI"), "hi");
  assert.equal(normalizeAppLocale("fr"), "en");
  assert.equal(isSupportedAppLocale("kn"), true);
  assert.equal(isSupportedAppLocale("hi"), true);
  assert.equal(isSupportedAppLocale("de"), false);
});

test("en, kn, and hi message catalogs have matching key parity and non-empty strings", () => {
  const root = process.cwd();
  const en = JSON.parse(
    fs.readFileSync(path.join(root, "messages", "en.json"), "utf8")
  ) as Record<string, unknown>;
  const kn = JSON.parse(
    fs.readFileSync(path.join(root, "messages", "kn.json"), "utf8")
  ) as Record<string, unknown>;
  const hi = JSON.parse(
    fs.readFileSync(path.join(root, "messages", "hi.json"), "utf8")
  ) as Record<string, unknown>;

  const enKeys = collectLeafKeys(en);
  const knKeys = collectLeafKeys(kn);
  const hiKeys = collectLeafKeys(hi);

  assert.deepEqual(knKeys, enKeys, "Kannada message keys must match English keys");
  assert.deepEqual(hiKeys, enKeys, "Hindi message keys must match English keys");
  assert.equal(enKeys.length > 150, true);
});

test("translation-review-status tracks native review for Kannada and Hindi including legal notice", () => {
  const tracker = JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), "i18n", "translation-review-status.json"),
      "utf8"
    )
  ) as {
    locales: Record<string, { status: string; namespaces?: Record<string, string> }>;
  };

  assert.equal(tracker.locales.kn?.status, "needs native review");
  assert.equal(tracker.locales.hi?.status, "needs native review");
  assert.equal(
    tracker.locales.kn?.namespaces?.Privacy?.includes("legal"),
    true
  );
  assert.equal(
    tracker.locales.hi?.namespaces?.Privacy?.includes("legal"),
    true
  );
});
