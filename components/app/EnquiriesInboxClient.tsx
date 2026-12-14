"use client";

import * as React from "react";
import Link from "next/link";
import {
  Calendar,
  Check,
  ExternalLink,
  Inbox,
  Mail,
  MailCheck,
  MailWarning,
  Phone,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Tabs } from "@/components/ui/Tabs";
import { Toast } from "@/components/ui/Toast";
import type { OwnerEnquiryItem } from "@/lib/enquiries/store";

interface SiteFilterOption {
  id: string;
  name: string;
  slug: string;
}

interface EnquiriesInboxClientProps {
  initialItems: OwnerEnquiryItem[];
  initialUnreadCount: number;
  sitesList: SiteFilterOption[];
}

function formatDateTime(ts: number): string {
  try {
    return new Date(ts).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return new Date(ts).toISOString();
  }
}

export function EnquiriesInboxClient({
  initialItems,
  initialUnreadCount,
  sitesList,
}: EnquiriesInboxClientProps) {
  const [items, setItems] = React.useState<OwnerEnquiryItem[]>(initialItems);
  const [unreadCount, setUnreadCount] = React.useState<number>(initialUnreadCount);
  const [filterTab, setFilterTab] = React.useState<"all" | "unread">("all");
  const [siteFilter, setSiteFilter] = React.useState<string>("all");
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [toast, setToast] = React.useState<{
    message: string;
    tone: "success" | "error" | "info";
  } | null>(null);

  const filteredItems = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (filterTab === "unread" && item.isRead) return false;
      if (siteFilter !== "all" && item.siteId !== siteFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        (item.email ?? "").toLowerCase().includes(q) ||
        (item.phone ?? "").toLowerCase().includes(q) ||
        item.siteName.toLowerCase().includes(q)
      );
    });
  }, [items, filterTab, siteFilter, searchQuery]);

  async function toggleRead(item: OwnerEnquiryItem) {
    const nextRead = !item.isRead;
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/enquiries/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: nextRead }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as { error?: string } | null;
        setToast({
          message: err?.error || "Could not update enquiry status.",
          tone: "error",
        });
        return;
      }
      setItems((prev) =>
        prev.map((row) =>
          row.id === item.id ? { ...row, isRead: nextRead } : row
        )
      );
      setUnreadCount((prev) => Math.max(0, prev + (nextRead ? -1 : 1)));
      setToast({
        message: nextRead ? "Marked as read." : "Marked as unread.",
        tone: "success",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function deleteEnquiry(item: OwnerEnquiryItem) {
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/enquiries/${item.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as { error?: string } | null;
        setToast({
          message: err?.error || "Could not delete enquiry.",
          tone: "error",
        });
        return;
      }
      setItems((prev) => prev.filter((row) => row.id !== item.id));
      if (!item.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
      setToast({ message: "Enquiry deleted.", tone: "success" });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-headline font-bold text-3xl text-text-primary tracking-tight">
              Enquiries
            </h1>
            {unreadCount > 0 && (
              <span
                aria-label={`${unreadCount} unread enquiries`}
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-tint text-primary-on-tint border border-primary/20"
              >
                {unreadCount} unread
              </span>
            )}
          </div>
          <p className="text-sm text-text-secondary max-w-2xl leading-relaxed">
            Visitor enquiries submitted through your published Pinsite pages.
            Email alerts are also sent to your verified Google account email when Resend is configured.
          </p>
        </div>

        <Link href="/sites">
          <Button variant="secondary" size="sm">
            Back to My websites
          </Button>
        </Link>
      </div>

      {/* Retention & privacy notice */}
      <div className="bg-surface border border-border rounded-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-text-secondary">
        <p className="leading-relaxed">
          <strong className="text-text-primary font-semibold">Retention:</strong>{" "}
          Enquiries remain in your dashboard so no customer lead is lost if email delivery fails. Deleting a website permanently deletes all enquiries for that site, or you can delete individual messages here.
        </p>
        <Link
          href="/privacy"
          className="text-primary font-medium hover:underline whitespace-nowrap shrink-0"
        >
          Privacy policy
        </Link>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <Tabs
          activeId={filterTab}
          onChange={(v) => setFilterTab(v as "all" | "unread")}
          items={[
            { id: "all", label: "All", count: items.length },
            { id: "unread", label: "Unread", count: unreadCount },
          ]}
        />

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
          {sitesList.length > 1 && (
            <select
              aria-label="Filter by website"
              value={siteFilter}
              onChange={(e) => setSiteFilter(e.target.value)}
              className="px-3.5 py-2.5 bg-surface border border-border rounded-[10px] text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            >
              <option value="all">All websites</option>
              {sitesList.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          )}
          <div className="w-full sm:w-72">
            <Input
              aria-label="Search enquiries"
              placeholder="Search name, message, phone…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leadingIcon={<Search className="w-4 h-4" strokeWidth={1.5} />}
            />
          </div>
        </div>
      </div>

      {/* List */}
      {filteredItems.length === 0 ? (
        <EmptyState
          icon={<Inbox className="w-7 h-7" strokeWidth={1.5} />}
          title={
            items.length === 0
              ? "No enquiries yet"
              : "No matching enquiries"
          }
          description={
            items.length === 0
              ? "Turn on the optional Enquiry form inside any website's Contact section in the editor to start receiving visitor messages here."
              : "Try clearing your search or switching back to All enquiries."
          }
          action={
            items.length === 0 ? (
              <Link href="/sites">
                <Button variant="primary">Open My websites</Button>
              </Link>
            ) : (
              <Button
                variant="secondary"
                onClick={() => {
                  setFilterTab("all");
                  setSiteFilter("all");
                  setSearchQuery("");
                }}
              >
                Reset filters
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const busy = busyId === item.id;
            const telHref = item.phone
              ? `tel:${item.phone.replace(/[^+\d]/g, "")}`
              : null;

            return (
              <article
                key={item.id}
                className={`bg-surface border rounded-card p-5 space-y-4 shadow-soft transition-colors ${
                  item.isRead
                    ? "border-border"
                    : "border-primary/40 ring-1 ring-primary/10"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      {!item.isRead && (
                        <span
                          className="w-2 h-2 rounded-full bg-primary shrink-0"
                          title="Unread"
                        />
                      )}
                      <h2 className="font-headline font-semibold text-lg text-text-primary break-words">
                        {item.name}
                      </h2>
                      <Chip variant={item.isRead ? "subtle" : "teal"}>
                        {item.isRead ? "Read" : "Unread"}
                      </Chip>
                      {item.emailStatus === "sent" ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-primary-on-tint bg-teal-tint px-2 py-0.5 rounded-md">
                          <MailCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
                          Email sent
                        </span>
                      ) : item.emailStatus === "failed" ? (
                        <span
                          title={item.emailError || "Email delivery failed"}
                          className="inline-flex items-center gap-1 text-xs font-medium text-error bg-error-tint px-2 py-0.5 rounded-md"
                        >
                          <MailWarning className="w-3.5 h-3.5" strokeWidth={1.5} />
                          Email failed (saved)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-text-secondary bg-surface-subtle px-2 py-0.5 rounded-md">
                          <Mail className="w-3.5 h-3.5" strokeWidth={1.5} />
                          Saved in inbox
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-secondary">
                      <Link
                        href={`/s/${item.siteSlug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                      >
                        <span>{item.siteName}</span>
                        <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                      </Link>
                      <span>·</span>
                      <time dateTime={new Date(item.createdAt).toISOString()}>
                        {formatDateTime(item.createdAt)}
                      </time>
                      {item.preferredDate && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 font-medium text-text-primary">
                            <Calendar className="w-3.5 h-3.5 text-primary" strokeWidth={1.5} />
                            Preferred date: {item.preferredDate}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={busy}
                      onClick={() => void toggleRead(item)}
                      className="inline-flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>{item.isRead ? "Mark unread" : "Mark read"}</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => void deleteEnquiry(item)}
                      aria-label={`Delete enquiry from ${item.name}`}
                      className="text-error hover:bg-error-tint hover:text-error"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </Button>
                  </div>
                </div>

                <div className="bg-surface-subtle border border-border rounded-[10px] p-4 text-sm text-text-primary whitespace-pre-wrap break-words leading-relaxed">
                  {item.message}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs">
                  {item.phone && telHref && (
                    <a
                      href={telHref}
                      className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
                    >
                      <Phone className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>{item.phone}</span>
                    </a>
                  )}
                  {item.email && (
                    <a
                      href={`mailto:${item.email}`}
                      className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline break-all"
                    >
                      <Mail className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>{item.email}</span>
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Toast
        open={Boolean(toast)}
        message={toast?.message ?? ""}
        type={toast?.tone}
        onClose={() => setToast(null)}
      />
    </div>
  );
}
