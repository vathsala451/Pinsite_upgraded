"use client";

import * as React from "react";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { UserMenu } from "@/components/auth/UserMenu";
import { BrandMark } from "@/components/ui/BrandMark";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import type { SessionUser } from "@/lib/auth/session";

export function MarketingHeader({
  user,
}: {
  user: Pick<SessionUser, "name" | "email" | "picture"> | null;
}) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const locale = useLocale();
  const t = useTranslations("Header");
  const isCompactLocale = locale !== "en";

  const navItems = [
    { label: t("howItWorks"), href: "/#how-it-works" },
    { label: t("templates"), href: "/#templates" },
    { label: t("pricing"), href: "/#pricing" },
    { label: t("faq"), href: "/#faq" },
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-surface/95 border-b border-border shadow-soft">
      <div className="h-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 flex items-center justify-between gap-3 sm:gap-4">
        <BrandMark href="/" size="md" />

        <nav
          aria-label="Primary navigation"
          className={`${
            isCompactLocale ? "hidden lg:flex" : "hidden md:flex"
          } items-center gap-6 lg:gap-7 text-sm font-medium text-text-secondary`}
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-primary transition-colors whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink-0">
          <LanguageSwitcher variant="header" />
          {user ? (
            <UserMenu user={user} />
          ) : (
            <Link
              href="/signin"
              className="hidden sm:inline text-sm font-medium text-text-secondary hover:text-primary transition-colors whitespace-nowrap"
            >
              {t("signIn")}
            </Link>
          )}
          <Link
            href="/#build"
            className="bg-primary text-white px-2.5 sm:px-5 py-2 sm:py-2.5 rounded-[10px] text-xs sm:text-sm font-semibold hover:bg-primary-hover transition-colors whitespace-nowrap max-w-[138px] sm:max-w-none truncate"
          >
            {t("buildMySite")}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t("closeMenu") : t("openMenu")}
            aria-expanded={mobileOpen}
            className={`${
              isCompactLocale ? "lg:hidden" : "md:hidden"
            } p-2 rounded-[10px] border border-border text-text-primary hover:bg-surface-subtle transition-colors shrink-0`}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" strokeWidth={1.5} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className={`${
            isCompactLocale ? "lg:hidden" : "md:hidden"
          } border-t border-border bg-surface px-4 py-4`}
        >
          <nav className="flex flex-col gap-3 text-sm font-medium text-text-secondary">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 hover:text-primary transition-colors"
              >
                {item.label}
              </Link>
            ))}
            {!user && (
              <Link
                href="/signin"
                onClick={() => setMobileOpen(false)}
                className="sm:hidden py-1.5 text-primary font-semibold"
              >
                {t("signIn")}
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
