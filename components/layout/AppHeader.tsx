import Link from "next/link";
import { Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { UserMenu } from "@/components/auth/UserMenu";
import { BrandMark } from "@/components/ui/BrandMark";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { getCurrentUser } from "@/lib/auth/session";
import { countUnreadEnquiriesForUser } from "@/lib/enquiries/store";

interface AppHeaderProps {
  activePath?: "sites" | "new" | "enquiries";
}

export async function AppHeader({ activePath }: AppHeaderProps) {
  const [user, t] = await Promise.all([
    getCurrentUser(),
    getTranslations("Header"),
  ]);
  const unreadCount = user ? await countUnreadEnquiriesForUser(user.id) : 0;

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-surface/95 border-b border-border shadow-soft">
      <div className="h-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 flex items-center justify-between gap-3 sm:gap-4">
        <BrandMark href="/" size="sm" />

        <nav
          aria-label="Application navigation"
          className="flex items-center gap-2.5 sm:gap-3.5 lg:gap-5 min-w-0"
        >
          <Link
            href="/sites"
            className={`hidden sm:inline text-sm font-medium whitespace-nowrap transition-colors ${
              activePath === "sites"
                ? "text-primary font-semibold"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {t("myWebsites")}
          </Link>
          <Link
            href="/enquiries"
            className={`hidden sm:inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
              activePath === "enquiries"
                ? "text-primary font-semibold"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            <span>{t("enquiries")}</span>
            {unreadCount > 0 && (
              <span
                aria-label={t("unreadAria", { count: unreadCount })}
                className="px-1.5 py-0.5 rounded-full text-[11px] font-semibold leading-none bg-teal-tint text-primary-on-tint border border-primary/20"
              >
                {unreadCount}
              </span>
            )}
          </Link>
          <LanguageSwitcher variant="header" />
          <Link
            href="/#build"
            className="inline-flex items-center gap-1.5 bg-primary text-white px-3 sm:px-4 py-2 rounded-[10px] text-sm font-medium hover:bg-primary-hover transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            <span className="sm:hidden">{t("newShort")}</span>
            <span className="hidden sm:inline">{t("newWebsite")}</span>
          </Link>
          {user ? (
            <div className="shrink-0">
              <UserMenu user={user} unreadEnquiriesCount={unreadCount} />
            </div>
          ) : (
            <Link
              href="/signin"
              className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors whitespace-nowrap"
            >
              {t("signIn")}
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
