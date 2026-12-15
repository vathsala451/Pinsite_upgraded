"use client";

import * as React from "react";
import { Globe } from "lucide-react";
import { SITE_LOCALE_META, type SiteLocale } from "@/lib/site/languages";
import type { RestaurantPage } from "./restaurant/types";

interface SiteLanguageSwitcherProps {
  siteSlug?: string;
  siteLocale: SiteLocale;
  availableLocales: SiteLocale[];
  activePage?: RestaurantPage;
  previewQuery?: boolean;
  onSelectLocale?: (locale: SiteLocale) => void;
  variant?: "header" | "mobile";
  borderColor?: string;
  textColor?: string;
  accentColor?: string;
  onAccentColor?: string;
}

export function buildLocalizedSiteHref(
  siteSlug: string,
  targetLocale: SiteLocale,
  activePage: RestaurantPage = "home",
  previewQuery?: boolean
): string {
  const prefix =
    targetLocale === "en" ? `/s/${siteSlug}` : `/s/${siteSlug}/${targetLocale}`;
  const pageSuffix = activePage && activePage !== "home" ? `/${activePage}` : "";
  const qs = previewQuery ? "?preview=1" : "";
  return `${prefix}${pageSuffix}${qs}`;
}

export function SiteLanguageSwitcher({
  siteSlug,
  siteLocale,
  availableLocales,
  activePage = "home",
  previewQuery,
  onSelectLocale,
  variant = "header",
  borderColor = "rgba(15,23,42,0.16)",
  textColor = "inherit",
  accentColor = "#0F766E",
  onAccentColor = "#FFFFFF",
}: SiteLanguageSwitcherProps) {
  if (availableLocales.length <= 1) return null;

  if (variant === "mobile") {
    return (
      <div
        className="pt-2 mt-2 border-t flex flex-wrap items-center gap-2"
        style={{ borderColor }}
      >
        <span className="inline-flex items-center gap-1.5 text-xs opacity-70 mr-1">
          <Globe className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
          <span>{SITE_LOCALE_META[siteLocale].native}</span>
        </span>
        {availableLocales.map((loc) => {
          const active = loc === siteLocale;
          const meta = SITE_LOCALE_META[loc];
          const cls =
            "px-2.5 py-1 rounded-md text-xs font-medium border transition-opacity whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current";
          const st = active
            ? {
                backgroundColor: accentColor,
                color: onAccentColor,
                borderColor: accentColor,
              }
            : { borderColor, color: textColor };

          if (onSelectLocale || !siteSlug) {
            return (
              <button
                key={loc}
                type="button"
                onClick={() => onSelectLocale?.(loc)}
                aria-current={active ? "true" : undefined}
                className={cls}
                style={st}
              >
                {meta.native}
              </button>
            );
          }

          return (
            <a
              key={loc}
              href={buildLocalizedSiteHref(siteSlug, loc, activePage, previewQuery)}
              aria-current={active ? "page" : undefined}
              className={cls}
              style={st}
            >
              {meta.native}
            </a>
          );
        })}
      </div>
    );
  }

  if (availableLocales.length > 3) {
    return (
      <div
        role="navigation"
        aria-label="Language"
        className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 shrink-0"
        style={{ borderColor, color: textColor }}
      >
        <Globe className="w-3.5 h-3.5 opacity-75 shrink-0" strokeWidth={1.5} />
        <select
          aria-label="Language"
          value={siteLocale}
          onChange={(e) => {
            const next = e.target.value as SiteLocale;
            if (onSelectLocale || !siteSlug) {
              onSelectLocale?.(next);
            } else {
              window.location.assign(
                buildLocalizedSiteHref(siteSlug, next, activePage, previewQuery)
              );
            }
          }}
          className="bg-transparent text-xs font-medium cursor-pointer focus:outline-none pr-1"
          style={{ color: textColor }}
        >
          {availableLocales.map((loc) => (
            <option
              key={loc}
              value={loc}
              style={{ color: "#0F172A", backgroundColor: "#FFFFFF" }}
            >
              {SITE_LOCALE_META[loc].native}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div
      role="navigation"
      aria-label="Language"
      className="hidden sm:inline-flex items-center gap-1 rounded-lg border px-1.5 py-1 shrink-0"
      style={{ borderColor, color: textColor }}
    >
      <Globe className="w-3.5 h-3.5 opacity-70 ml-1 shrink-0" strokeWidth={1.5} />
      {availableLocales.map((loc) => {
        const active = loc === siteLocale;
        const meta = SITE_LOCALE_META[loc];
        const cls =
          "px-2 py-0.5 rounded text-xs font-medium transition-opacity whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current";
        const st = active
          ? { backgroundColor: accentColor, color: onAccentColor }
          : { opacity: 0.78 };

        if (onSelectLocale || !siteSlug) {
          return (
            <button
              key={loc}
              type="button"
              onClick={() => onSelectLocale?.(loc)}
              aria-current={active ? "true" : undefined}
              className={cls}
              style={st}
            >
              {meta.native}
            </button>
          );
        }

        return (
          <a
            key={loc}
            href={buildLocalizedSiteHref(siteSlug, loc, activePage, previewQuery)}
            aria-current={active ? "page" : undefined}
            className={cls}
            style={st}
          >
            {meta.native}
          </a>
        );
      })}
    </div>
  );
}
