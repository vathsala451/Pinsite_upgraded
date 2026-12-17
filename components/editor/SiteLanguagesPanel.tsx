"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, Eye, Globe, RefreshCw, Sparkles } from "lucide-react";
import type { SiteTranslation, WebsiteConfig } from "@/lib/ai/schema";
import {
  computeSourceContentHash,
  isTranslationOutOfDate,
  SITE_ADDITIONAL_LOCALES,
  SITE_LOCALE_META,
  type SiteAdditionalLocale,
  type SiteLocale,
} from "@/lib/site/languages";
import { getSiteStrings } from "@/lib/site/strings";

interface SiteLanguagesPanelProps {
  siteId: string;
  siteSlug: string;
  config: WebsiteConfig;
  previewLocale: SiteLocale;
  onPreviewLocaleChange: (loc: SiteLocale) => void;
  updateConfig: (updater: (prev: WebsiteConfig) => WebsiteConfig) => void;
}

const inputCls =
  "w-full px-3 py-2 bg-surface border border-border rounded-[10px] text-sm text-text-primary focus:outline-none focus:border-primary";

export function SiteLanguagesPanel({
  siteId,
  siteSlug,
  config,
  previewLocale,
  onPreviewLocaleChange,
  updateConfig,
}: SiteLanguagesPanelProps) {
  const [selectedLang, setSelectedLang] = React.useState<SiteAdditionalLocale>("kn");
  const [translating, setTranslating] = React.useState<SiteAdditionalLocale | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const entry: SiteTranslation | undefined = config.translations?.[selectedLang];
  const enabled = Boolean(entry?.enabled);
  const reviewed = Boolean(entry?.reviewed);
  const outOfDate = Boolean(entry?.translatedAt && isTranslationOutOfDate(config, selectedLang));
  const meta = SITE_LOCALE_META[selectedLang];
  const defaultStrings = getSiteStrings(selectedLang, config.template);

  function patchTranslation(
    lang: SiteAdditionalLocale,
    updater: (cur: SiteTranslation) => SiteTranslation
  ) {
    updateConfig((prev) => {
      const cur: SiteTranslation = prev.translations?.[lang] ?? {
        enabled: true,
        reviewed: false,
        sourceHash: computeSourceContentHash(prev),
      };
      return {
        ...prev,
        translations: {
          ...(prev.translations ?? {}),
          [lang]: updater(cur),
        },
      };
    });
  }

  function handleToggleLanguage(lang: SiteAdditionalLocale, nextEnabled: boolean) {
    setError(null);
    patchTranslation(lang, (cur) => ({
      ...cur,
      enabled: nextEnabled,
      reviewed: nextEnabled ? cur.reviewed : false,
    }));
    if (!nextEnabled && previewLocale === lang) {
      onPreviewLocaleChange("en");
    }
  }

  async function handleGenerateTranslation(lang: SiteAdditionalLocale) {
    setError(null);
    setTranslating(lang);
    try {
      const res = await fetch(`/api/sites/${siteId}/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetLocale: lang }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        translation?: SiteTranslation;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.translation) {
        setError(data.error || "Could not generate translation.");
        return;
      }
      const nextTranslation: SiteTranslation = {
        ...data.translation,
        enabled: true,
        reviewed: false,
      };
      updateConfig((prev) => ({
        ...prev,
        translations: {
          ...(prev.translations ?? {}),
          [lang]: nextTranslation,
        },
      }));
      onPreviewLocaleChange(lang);
    } catch {
      setError("Network error while running AI translation.");
    } finally {
      setTranslating(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-[10px] border border-border bg-surface-subtle/50 p-3 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-text-primary">
          <Globe className="w-4 h-4 text-primary shrink-0" strokeWidth={1.5} />
          <span>Customer site languages</span>
        </div>
        <p className="text-xs text-text-secondary leading-relaxed">
          Source language is <strong>English</strong> (live at{" "}
          <code className="text-[11px]">/s/{siteSlug}</code>). Business name,
          address, Google reviews, ratings, and photo credits always stay as Google
          provides them.
        </p>

        <label className="flex items-center gap-2 pt-1 text-xs font-medium text-text-primary cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(config.ownerInputs?.useLocalNumerals)}
            onChange={(e) =>
              updateConfig((prev) => ({
                ...prev,
                ownerInputs: {
                  ...prev.ownerInputs,
                  useLocalNumerals: e.target.checked,
                },
              }))
            }
            className="rounded border-border text-primary focus:ring-primary"
          />
          <span>Use local numerals for hours &amp; review counts</span>
        </label>
      </div>

      {/* Language selector pills */}
      <div className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary block">
          Additional languages
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {SITE_ADDITIONAL_LOCALES.map((lang) => {
            const info = SITE_LOCALE_META[lang];
            const tEntry = config.translations?.[lang];
            const isSel = selectedLang === lang;
            const isOod = Boolean(tEntry?.translatedAt && isTranslationOutOfDate(config, lang));
            return (
              <button
                key={lang}
                type="button"
                onClick={() => setSelectedLang(lang)}
                className={`p-2 rounded-[10px] border text-left transition-colors ${
                  isSel
                    ? "bg-teal-tint/60 border-primary ring-1 ring-primary/30"
                    : "bg-surface border-border hover:bg-surface-subtle"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-text-primary">
                    {info.native}
                  </span>
                  <span className="text-[10px] text-text-secondary">
                    {info.english}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {tEntry?.enabled ? (
                    tEntry.reviewed ? (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-teal-tint text-primary-on-tint">
                        Ready
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-warning-tint text-warning-ink">
                        Needs review
                      </span>
                    )
                  ) : (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-subtle text-text-secondary">
                      Off
                    </span>
                  )}
                  {isOod && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-warning-tint text-warning-ink">
                      Out of date
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected language workspace */}
      <div className="rounded-[10px] border border-border bg-surface p-3.5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-text-primary">
              {meta.native} ({meta.english})
            </p>
            <p className="text-[11px] text-text-secondary">
              URL: /s/{siteSlug}/{selectedLang}
            </p>
          </div>
          <label className="flex items-center gap-1.5 text-xs font-medium text-text-primary cursor-pointer">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => handleToggleLanguage(selectedLang, e.target.checked)}
              className="rounded border-border text-primary focus:ring-primary"
            />
            <span>Enable</span>
          </label>
        </div>

        {error && (
          <p
            role="alert"
            className="text-xs font-medium text-error bg-error-tint border border-error/20 rounded-lg px-3 py-2"
          >
            {error}
          </p>
        )}

        {/* AI translate / refresh controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={translating !== null}
            onClick={() => void handleGenerateTranslation(selectedLang)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-hover disabled:opacity-50 transition-colors"
          >
            {translating === selectedLang ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
            ) : (
              <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
            )}
            <span>
              {entry?.translatedAt
                ? outOfDate
                  ? "Refresh AI translation"
                  : "Re-translate with AI"
                : `Translate to ${meta.english} with AI`}
            </span>
          </button>

          {enabled && (
            <button
              type="button"
              onClick={() =>
                onPreviewLocaleChange(
                  previewLocale === selectedLang ? "en" : selectedLang
                )
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                previewLocale === selectedLang
                  ? "bg-teal-tint text-primary-on-tint border-primary/30"
                  : "bg-surface text-text-primary border-border hover:bg-surface-subtle"
              }`}
            >
              <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>
                {previewLocale === selectedLang ? "Previewing" : "Preview"}
              </span>
            </button>
          )}
        </div>

        {/* Out-of-date warning */}
        {outOfDate && (
          <div className="rounded-lg border border-warning/30 bg-warning-tint px-3 py-2 text-xs text-warning-ink flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <strong>Out of date:</strong> Your English source text changed since
              this translation was generated. Refresh with AI or edit below, then
              re-confirm review.
            </div>
          </div>
        )}

        {/* Review gate banner & checkbox */}
        {enabled && (
          <div
            data-testid="translation-review-gate"
            className={`rounded-lg border px-3 py-2.5 space-y-2 ${
              reviewed
                ? "bg-teal-tint/50 border-primary/25"
                : "bg-warning-tint border-warning/30"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-semibold">
              {reviewed ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" strokeWidth={1.5} />
                  <span className="text-primary-on-tint">
                    Reviewed — /s/{siteSlug}/{selectedLang} will publish live
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-warning shrink-0" strokeWidth={1.5} />
                  <span className="text-warning-ink">
                    AI translation: review before publishing
                  </span>
                </>
              )}
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
              <input
                type="checkbox"
                checked={reviewed}
                onChange={(e) =>
                  patchTranslation(selectedLang, (cur) => ({
                    ...cur,
                    enabled: true,
                    reviewed: e.target.checked,
                    reviewedAt: e.target.checked ? Date.now() : undefined,
                  }))
                }
                className="rounded border-border text-primary focus:ring-primary"
              />
              <span>I have reviewed this {meta.english} translation</span>
            </label>
          </div>
        )}

        {/* Editable translated fields */}
        {enabled && (
          <div className="space-y-3 pt-2 border-t border-border">
            <p className="text-[11px] font-medium text-warning-ink bg-warning-tint/70 px-2.5 py-1 rounded">
              AI translation: review before publishing
            </p>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-primary">
                SEO Page Title ({meta.native})
              </label>
              <input
                type="text"
                maxLength={160}
                value={entry?.seoTitle ?? ""}
                placeholder={config.seo.title}
                onChange={(e) =>
                  patchTranslation(selectedLang, (cur) => ({
                    ...cur,
                    seoTitle: e.target.value,
                  }))
                }
                className={inputCls}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-primary">
                SEO Meta Description ({meta.native})
              </label>
              <textarea
                rows={2}
                maxLength={320}
                value={entry?.seoDescription ?? ""}
                placeholder={config.seo.description}
                onChange={(e) =>
                  patchTranslation(selectedLang, (cur) => ({
                    ...cur,
                    seoDescription: e.target.value,
                  }))
                }
                className={`${inputCls} resize-y`}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-primary">
                Hero Headline
              </label>
              <input
                type="text"
                maxLength={160}
                value={entry?.heroHeadline ?? ""}
                placeholder={config.hero.headline}
                onChange={(e) =>
                  patchTranslation(selectedLang, (cur) => ({
                    ...cur,
                    heroHeadline: e.target.value,
                  }))
                }
                className={inputCls}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-primary">
                Hero Subheadline
              </label>
              <textarea
                rows={2}
                maxLength={400}
                value={entry?.heroSubheadline ?? ""}
                placeholder={config.hero.subheadline}
                onChange={(e) =>
                  patchTranslation(selectedLang, (cur) => ({
                    ...cur,
                    heroSubheadline: e.target.value,
                  }))
                }
                className={`${inputCls} resize-y`}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-primary">
                Hero Button Label
              </label>
              <input
                type="text"
                maxLength={64}
                value={entry?.heroPrimaryCtaLabel ?? ""}
                placeholder={config.hero.primaryCta.label}
                onChange={(e) =>
                  patchTranslation(selectedLang, (cur) => ({
                    ...cur,
                    heroPrimaryCtaLabel: e.target.value,
                  }))
                }
                className={inputCls}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-primary">
                About Heading
              </label>
              <input
                type="text"
                maxLength={160}
                value={entry?.aboutHeading ?? ""}
                placeholder={config.about.heading}
                onChange={(e) =>
                  patchTranslation(selectedLang, (cur) => ({
                    ...cur,
                    aboutHeading: e.target.value,
                  }))
                }
                className={inputCls}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-primary">
                About Text
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                value={entry?.aboutBody ?? ""}
                placeholder={config.about.body}
                onChange={(e) =>
                  patchTranslation(selectedLang, (cur) => ({
                    ...cur,
                    aboutBody: e.target.value,
                  }))
                }
                className={`${inputCls} resize-y`}
              />
            </div>

            {config.highlights.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-border">
                <span className="text-xs font-semibold text-text-primary block">
                  Highlights ({config.highlights.length})
                </span>
                {config.highlights.map((h, idx) => {
                  const th = entry?.highlights?.[idx];
                  return (
                    <div key={idx} className="space-y-1 p-2 rounded-lg bg-surface-subtle border border-border">
                      <input
                        type="text"
                        maxLength={120}
                        value={th?.label ?? ""}
                        placeholder={h.label}
                        onChange={(e) =>
                          patchTranslation(selectedLang, (cur) => {
                            const next = [...(cur.highlights ?? config.highlights.map((orig) => ({ label: orig.label, description: orig.description })))];
                            next[idx] = { ...next[idx], label: e.target.value };
                            return { ...cur, highlights: next };
                          })
                        }
                        className={inputCls}
                      />
                      {(h.description || th?.description) && (
                        <input
                          type="text"
                          maxLength={320}
                          value={th?.description ?? ""}
                          placeholder={h.description ?? ""}
                          onChange={(e) =>
                            patchTranslation(selectedLang, (cur) => {
                              const next = [...(cur.highlights ?? config.highlights.map((orig) => ({ label: orig.label, description: orig.description })))];
                              next[idx] = { ...next[idx], label: next[idx]?.label ?? h.label, description: e.target.value };
                              return { ...cur, highlights: next };
                            })
                          }
                          className={inputCls}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {config.services.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-border">
                <span className="text-xs font-semibold text-text-primary block">
                  Menu / Services descriptions (item names kept as typed)
                </span>
                {config.services.map((s, idx) => {
                  const ts = entry?.services?.[idx];
                  return (
                    <div key={idx} className="space-y-1 p-2 rounded-lg bg-surface-subtle border border-border">
                      <p className="text-xs font-semibold text-text-primary">
                        {s.name}
                      </p>
                      <textarea
                        rows={2}
                        maxLength={320}
                        value={ts?.description ?? ""}
                        placeholder={s.description ?? "Description..."}
                        onChange={(e) =>
                          patchTranslation(selectedLang, (cur) => {
                            const next = [...(cur.services ?? config.services.map((orig) => ({ description: orig.description })))];
                            next[idx] = { ...next[idx], description: e.target.value };
                            return { ...cur, services: next };
                          })
                        }
                        className={`${inputCls} resize-y`}
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {config.ownerInputs?.whatsappEnabled && (
              <div className="space-y-1 pt-2 border-t border-border">
                <label className="block text-xs font-medium text-text-primary">
                  WhatsApp pre-filled message ({meta.native})
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={entry?.whatsappMessage ?? ""}
                  placeholder={defaultStrings.defaults.whatsappDefaultMessage}
                  onChange={(e) =>
                    patchTranslation(selectedLang, (cur) => ({
                      ...cur,
                      whatsappMessage: e.target.value,
                    }))
                  }
                  className={`${inputCls} resize-y`}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
