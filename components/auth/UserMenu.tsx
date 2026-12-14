"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Inbox, LayoutGrid, LogOut, UserCog } from "lucide-react";
import { useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import type { SessionUser } from "@/lib/auth/session";

export function UserMenu({
  user,
  unreadEnquiriesCount = 0,
}: {
  user: Pick<SessionUser, "name" | "email" | "picture">;
  unreadEnquiriesCount?: number;
}) {
  const router = useRouter();
  const t = useTranslations("UserMenu");
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const initial = (user.name || user.email || "?").trim().charAt(0).toUpperCase();

  React.useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  async function signOut() {
    setBusy(true);
    await fetch("/api/auth/signout", { method: "POST" }).catch(() => null);
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        data-testid="user-menu-button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t("ariaLabel")}
        aria-expanded={open}
        className="w-9 h-9 rounded-full overflow-hidden border border-border bg-teal-tint-alt text-primary-on-tint text-sm font-semibold flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
      >
        {user.picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.picture}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          initial
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-surface border border-border rounded-card shadow-soft p-2 z-50">
          <div className="px-3 py-2 border-b border-border mb-1">
            {user.name && (
              <p className="text-sm font-semibold text-text-primary truncate">
                {user.name}
              </p>
            )}
            <p className="text-xs text-text-secondary truncate">{user.email}</p>
          </div>
          <Link
            href="/sites"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-sm text-text-primary hover:bg-surface-subtle"
          >
            <LayoutGrid className="w-4 h-4 text-text-secondary shrink-0" strokeWidth={1.5} />
            <span>{t("myWebsites")}</span>
          </Link>
          <Link
            href="/enquiries"
            onClick={() => setOpen(false)}
            className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-[10px] text-sm text-text-primary hover:bg-surface-subtle"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Inbox className="w-4 h-4 text-text-secondary shrink-0" strokeWidth={1.5} />
              <span className="truncate">{t("enquiries")}</span>
            </span>
            {unreadEnquiriesCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-teal-tint text-primary-on-tint shrink-0">
                {unreadEnquiriesCount}
              </span>
            )}
          </Link>
          <Link
            href="/settings"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-sm text-text-primary hover:bg-surface-subtle"
          >
            <UserCog className="w-4 h-4 text-text-secondary shrink-0" strokeWidth={1.5} />
            <span>{t("profileBilling")}</span>
          </Link>
          <LanguageSwitcher variant="menu" onChanged={() => setOpen(false)} />
          <button
            type="button"
            onClick={signOut}
            disabled={busy}
            className="w-full flex items-center gap-2.5 px-3 py-2 mt-1 border-t border-border pt-2.5 rounded-[10px] text-sm text-text-primary hover:bg-surface-subtle disabled:opacity-50 text-left"
          >
            <LogOut className="w-4 h-4 text-text-secondary shrink-0" strokeWidth={1.5} />
            <span>{busy ? t("signingOut") : t("signOut")}</span>
          </button>
        </div>
      )}
    </div>
  );
}
