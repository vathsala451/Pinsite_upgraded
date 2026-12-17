import { and, count, desc, eq, gte } from "drizzle-orm";
import type { WebsiteConfig } from "@/lib/ai/schema";
import { db, ensureDbReady } from "@/lib/db";
import { enquiries, places, sites, users } from "@/lib/db/schema";
import type { PlaceDetails } from "@/lib/places/types";

export interface OwnerEnquiryItem {
  id: string;
  siteId: string;
  siteSlug: string;
  siteName: string;
  name: string;
  phone: string | null;
  email: string | null;
  message: string;
  preferredDate: string | null;
  language: string;
  isRead: boolean;
  emailStatus: string;
  emailError: string | null;
  createdAt: number;
}

export async function getPublishedSiteForEnquiry(slug: string) {
  await ensureDbReady();
  const rows = await db
    .select({
      siteId: sites.id,
      userId: sites.userId,
      slug: sites.slug,
      placeId: sites.placeId,
      status: sites.status,
      config: sites.config,
      placeRaw: places.rawDetails,
    })
    .from(sites)
    .leftJoin(places, eq(sites.placeId, places.placeId))
    .where(eq(sites.slug, slug))
    .limit(1);

  const row = rows[0];
  if (!row || row.status !== "published") return null;

  const config = row.config as WebsiteConfig;
  if (!config?.ownerInputs?.enquiryFormEnabled) {
    return null;
  }

  let ownerVerifiedEmail: string | null = null;
  if (row.userId) {
    const ownerRows = await db
      .select({
        email: users.email,
        googleSub: users.googleSub,
      })
      .from(users)
      .where(eq(users.id, row.userId))
      .limit(1);
    const owner = ownerRows[0];
    if (owner?.googleSub && owner.email?.trim()) {
      ownerVerifiedEmail = owner.email.trim();
    }
  }

  const place = (row.placeRaw ?? null) as PlaceDetails | null;
  const siteName =
    config.seo?.title?.trim() || place?.displayName?.text?.trim() || row.slug;

  return {
    siteId: row.siteId,
    slug: row.slug,
    siteName,
    ownerVerifiedEmail,
  };
}

export async function countSiteEnquiriesLast24Hours(
  siteId: string,
  nowMs = Date.now()
): Promise<number> {
  await ensureDbReady();
  const dayAgo = nowMs - 24 * 60 * 60 * 1000;
  const rows = await db
    .select({ total: count() })
    .from(enquiries)
    .where(and(eq(enquiries.siteId, siteId), gte(enquiries.createdAt, dayAgo)));
  return Number(rows[0]?.total ?? 0);
}

export async function countUnreadEnquiriesForUser(userId: string): Promise<number> {
  await ensureDbReady();
  const rows = await db
    .select({ total: count() })
    .from(enquiries)
    .innerJoin(sites, eq(enquiries.siteId, sites.id))
    .where(and(eq(sites.userId, userId), eq(enquiries.isRead, false)));
  return Number(rows[0]?.total ?? 0);
}

export async function listOwnerEnquiries(
  userId: string,
  options?: { siteId?: string; unreadOnly?: boolean; query?: string }
): Promise<{ items: OwnerEnquiryItem[]; unreadCount: number }> {
  await ensureDbReady();

  const conditions = [eq(sites.userId, userId)];
  if (options?.siteId) {
    conditions.push(eq(enquiries.siteId, options.siteId));
  }
  if (options?.unreadOnly) {
    conditions.push(eq(enquiries.isRead, false));
  }

  const rows = await db
    .select({
      id: enquiries.id,
      siteId: enquiries.siteId,
      siteSlug: sites.slug,
      siteConfig: sites.config,
      placeRaw: places.rawDetails,
      name: enquiries.name,
      phone: enquiries.phone,
      email: enquiries.email,
      message: enquiries.message,
      preferredDate: enquiries.preferredDate,
      language: enquiries.language,
      isRead: enquiries.isRead,
      emailStatus: enquiries.emailStatus,
      emailError: enquiries.emailError,
      createdAt: enquiries.createdAt,
    })
    .from(enquiries)
    .innerJoin(sites, eq(enquiries.siteId, sites.id))
    .leftJoin(places, eq(sites.placeId, places.placeId))
    .where(and(...conditions))
    .orderBy(desc(enquiries.createdAt));

  const q = options?.query?.trim().toLowerCase() ?? "";

  const mapped: OwnerEnquiryItem[] = rows
    .map((r) => {
      const cfg = r.siteConfig as WebsiteConfig | null;
      const place = r.placeRaw as PlaceDetails | null;
      const siteName =
        cfg?.seo?.title?.trim() || place?.displayName?.text?.trim() || r.siteSlug;
      return {
        id: r.id,
        siteId: r.siteId,
        siteSlug: r.siteSlug,
        siteName,
        name: r.name,
        phone: r.phone ?? null,
        email: r.email ?? null,
        message: r.message,
        preferredDate: r.preferredDate ?? null,
        language: r.language,
        isRead: Boolean(r.isRead),
        emailStatus: r.emailStatus,
        emailError: r.emailError ?? null,
        createdAt: r.createdAt,
      };
    })
    .filter((item) => {
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        (item.email ?? "").toLowerCase().includes(q) ||
        (item.phone ?? "").toLowerCase().includes(q) ||
        item.siteName.toLowerCase().includes(q)
      );
    });

  const unreadCount = await countUnreadEnquiriesForUser(userId);
  return { items: mapped, unreadCount };
}

export async function getOwnedEnquiry(
  enquiryId: string,
  userId: string
): Promise<OwnerEnquiryItem | null> {
  await ensureDbReady();
  const rows = await db
    .select({
      id: enquiries.id,
      siteId: enquiries.siteId,
      siteSlug: sites.slug,
      siteConfig: sites.config,
      placeRaw: places.rawDetails,
      name: enquiries.name,
      phone: enquiries.phone,
      email: enquiries.email,
      message: enquiries.message,
      preferredDate: enquiries.preferredDate,
      language: enquiries.language,
      isRead: enquiries.isRead,
      emailStatus: enquiries.emailStatus,
      emailError: enquiries.emailError,
      createdAt: enquiries.createdAt,
    })
    .from(enquiries)
    .innerJoin(sites, eq(enquiries.siteId, sites.id))
    .leftJoin(places, eq(sites.placeId, places.placeId))
    .where(and(eq(enquiries.id, enquiryId), eq(sites.userId, userId)))
    .limit(1);

  const r = rows[0];
  if (!r) return null;
  const cfg = r.siteConfig as WebsiteConfig | null;
  const place = r.placeRaw as PlaceDetails | null;
  return {
    id: r.id,
    siteId: r.siteId,
    siteSlug: r.siteSlug,
    siteName:
      cfg?.seo?.title?.trim() || place?.displayName?.text?.trim() || r.siteSlug,
    name: r.name,
    phone: r.phone ?? null,
    email: r.email ?? null,
    message: r.message,
    preferredDate: r.preferredDate ?? null,
    language: r.language,
    isRead: Boolean(r.isRead),
    emailStatus: r.emailStatus,
    emailError: r.emailError ?? null,
    createdAt: r.createdAt,
  };
}

export async function setOwnedEnquiryRead(
  enquiryId: string,
  userId: string,
  isRead: boolean
): Promise<boolean> {
  const existing = await getOwnedEnquiry(enquiryId, userId);
  if (!existing) return false;
  await db
    .update(enquiries)
    .set({ isRead })
    .where(eq(enquiries.id, enquiryId));
  return true;
}

export async function deleteOwnedEnquiry(
  enquiryId: string,
  userId: string
): Promise<boolean> {
  const existing = await getOwnedEnquiry(enquiryId, userId);
  if (!existing) return false;
  await db.delete(enquiries).where(eq(enquiries.id, enquiryId));
  return true;
}
