"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  APP_LOCALES,
  LOCALE_LABELS,
  normalizeAppLocale,
  type AppLocale,
} from "@/i18n/config";

interface LanguageSwitcherProps {
  variant?: "header" | "menu";
  onChanged?: () => void;
}

export function LanguageSwitcher({
  variant = "header",
  onChanged,
}: LanguageSwitcherProps) {
  const router = useRouter();
  const locale = normalizeAppLocale(useLocale());
  const t = useTranslations("LanguageSwitcher");
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  async function selectLocale(next: AppLocale) {
    if (next === locale) {
      setOpen(false);
      return;
    }
    setBusy(true);
    try {
      await fetch("/api/locale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: next }),
      });
      setOpen(false);
      onChanged?.();
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (variant === "menu") {
    return (
      <div className="px-3 py-2 border-t border-border mt-1 pt-2.5 space-y-1.5">
        <div className="flex items-center gap-2 text-xs font-medium text-text-secondary">
          <Globe className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
          <span>{t("label")}</span>
        </div>
        <div
          role="group"
          aria-label={t("ariaLabel")}
          className="grid grid-cols-3 gap-1"
        >
          {APP_LOCALES.map((code) => {
            const active = code === locale;
            const info = LOCALE_LABELS[code];
            return (
              <button
                key={code}
                type="button"
                disabled={busy}
                onClick={() => void selectLocale(code)}
                aria-pressed={active}
                className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-colors text-center truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 ${
                  active
                    ? "bg-teal-tint text-primary-on-tint border border-primary/30 font-semibold"
                    : "bg-surface-subtle text-text-secondary hover:text-text-primary border border-transparent"
                }`}
              >
                {info.short === "EN" ? "EN" : info.native}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const currentInfo = LOCALE_LABELS[locale];

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        disabled={busy}
        onClick={() => setOpen((v) => !v)}
        aria-label={t("ariaLabel")}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-[10px] border border-border bg-surface text-xs font-medium text-text-primary hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
      >
        <Globe className="w-3.5 h-3.5 text-text-secondary shrink-0" strokeWidth={1.5} />
        <span>{currentInfo.short}</span>
        <ChevronDown className="w-3 h-3 text-text-secondary shrink-0" strokeWidth={1.5} />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t("ariaLabel")}
          className="absolute right-0 mt-2 w-48 bg-surface border border-border rounded-card shadow-soft p-1.5 z-50"
        >
          {APP_LOCALES.map((code) => {
            const active = code === locale;
            const info = LOCALE_LABELS[code];
            return (
              <button
                key={code}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => void selectLocale(code)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-[10px] text-sm text-left transition-colors ${
                  active
                    ? "bg-teal-tint text-primary-on-tint font-semibold"
                    : "text-text-primary hover:bg-surface-subtle"
                }`}
              >
                <span className="truncate">
                  {info.native}
                  {info.native !== info.english && (
                    <span className="text-xs text-text-secondary ml-1.5">
                      ({info.english})
                    </span>
                  )}
                </span>
                {active && (
                  <Check className="w-4 h-4 text-primary shrink-0" strokeWidth={1.75} />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
