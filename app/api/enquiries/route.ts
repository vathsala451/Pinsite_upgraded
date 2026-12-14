import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getOwnedSite, requireApiUser, siteNotFound } from "@/lib/auth/guards";
import { db, ensureDbReady } from "@/lib/db";
import { enquiries } from "@/lib/db/schema";
import { sendEnquiryNotificationWithRetry } from "@/lib/enquiries/email";
import {
  countSiteEnquiriesLast24Hours,
  getPublishedSiteForEnquiry,
  listOwnerEnquiries,
} from "@/lib/enquiries/store";
import {
  ENQUIRY_GENERIC_REJECT_MESSAGE,
  ENQUIRY_MAX_BODY_BYTES,
  EnquiryRateLimiter,
  evaluateEnquiryAbuseAndValidate,
} from "@/lib/enquiries/validation";
import { getEnvStatus } from "@/lib/env";

export const dynamic = "force-dynamic";

declare global {
  var __pinsiteEnquiryRateLimiter: EnquiryRateLimiter | undefined;
}

const rateLimiter =
  globalThis.__pinsiteEnquiryRateLimiter ?? new EnquiryRateLimiter();
if (process.env.NODE_ENV !== "production") {
  globalThis.__pinsiteEnquiryRateLimiter = rateLimiter;
}

function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) {
    return fwd.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if (auth.response) return auth.response;

  const url = new URL(request.url);
  const siteId = url.searchParams.get("siteId")?.trim() || undefined;
  const unreadOnly = url.searchParams.get("unread") === "1";
  const query = url.searchParams.get("q") || undefined;

  if (siteId) {
    const owned = await getOwnedSite(siteId, auth.user.id);
    if (!owned) return siteNotFound();
  }

  const data = await listOwnerEnquiries(auth.user.id, {
    siteId,
    unreadOnly,
    query,
  });

  return NextResponse.json({
    ok: true,
    items: data.items,
    unreadCount: data.unreadCount,
  });
}

export async function POST(request: Request) {
  await ensureDbReady();

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declared = Number(contentLengthHeader);
    if (Number.isFinite(declared) && declared > ENQUIRY_MAX_BODY_BYTES) {
      return NextResponse.json(
        { ok: false, error: ENQUIRY_GENERIC_REJECT_MESSAGE },
        { status: 413 }
      );
    }
  }

  let rawBody = "";
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  if (Buffer.byteLength(rawBody, "utf8") > ENQUIRY_MAX_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: ENQUIRY_GENERIC_REJECT_MESSAGE },
      { status: 413 }
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const check = evaluateEnquiryAbuseAndValidate(parsedBody);
  if (!check.ok) {
    return NextResponse.json(
      { ok: false, error: check.error },
      { status: check.status }
    );
  }

  const target = await getPublishedSiteForEnquiry(check.data.slug);
  if (!target) {
    return NextResponse.json(
      { ok: false, error: "This enquiry form is not available." },
      { status: 404 }
    );
  }

  const dailyCount = await countSiteEnquiriesLast24Hours(target.siteId);
  const ip = getClientIp(request);
  const limitCheck = rateLimiter.checkAndConsume({
    ip,
    siteId: target.siteId,
    message: check.data.message,
    siteDailyCount: dailyCount,
  });

  if (!limitCheck.allowed) {
    return NextResponse.json(
      { ok: false, error: ENQUIRY_GENERIC_REJECT_MESSAGE },
      { status: 429 }
    );
  }

  const enquiryId = crypto.randomUUID();
  const now = Date.now();

  await db.insert(enquiries).values({
    id: enquiryId,
    siteId: target.siteId,
    name: check.data.name,
    phone: check.data.phone,
    email: check.data.email,
    message: check.data.message,
    preferredDate: check.data.preferredDate,
    language: check.data.language,
    isRead: false,
    emailStatus: "pending",
    emailError: null,
    createdAt: now,
  });

  const env = getEnvStatus();
  const siteUrl = `${env.appUrl.replace(/\/+$/, "")}/s/${target.slug}`;

  const emailResult = await sendEnquiryNotificationWithRetry({
    enquiryId,
    siteId: target.siteId,
    siteName: target.siteName,
    siteUrl,
    ownerVerifiedEmail: target.ownerVerifiedEmail,
    visitorName: check.data.name,
    visitorPhone: check.data.phone,
    visitorEmail: check.data.email,
    preferredDate: check.data.preferredDate,
    message: check.data.message,
    language: check.data.language,
  });

  await db
    .update(enquiries)
    .set({
      emailStatus: emailResult.status,
      emailError: emailResult.error ? emailResult.error.slice(0, 240) : null,
    })
    .where(eq(enquiries.id, enquiryId));

  return NextResponse.json(
    {
      ok: true,
      id: enquiryId,
      emailStatus: emailResult.status,
    },
    { status: 201 }
  );
}
