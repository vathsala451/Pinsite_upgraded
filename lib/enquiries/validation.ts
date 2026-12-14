import { z } from "zod";

export const ENQUIRY_MAX_BODY_BYTES = 8 * 1024;
export const ENQUIRY_MIN_SUBMIT_MS = 2500;
export const ENQUIRY_MAX_PER_IP_PER_HOUR = 5;
export const ENQUIRY_MAX_PER_SITE_PER_DAY = 50;
export const ENQUIRY_GENERIC_REJECT_MESSAGE =
  "Unable to send your enquiry right now. Please try again later or call us directly.";

const HTML_TAG_RE = /<\/?[a-z][a-z0-9]*(?:\s[^>]*)?>/i;
const URL_IN_TEXT_RE =
  /(?:https?:\/\/|www\.|[a-z0-9-]+\.(?:com|net|org|info|biz|ru|cn|xyz|top|click|site|online|shop|vip)\b)/gi;
const REPEATED_CHAR_RE = /(.)\1{9,}/;

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function sanitizeEmailHeader(input: string): string {
  return input.replace(/[\r\n\u0000-\u001F]+/g, " ").trim().slice(0, 150);
}

export function isPlausiblePhone(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (!/^[+\d\s().-]+$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export function containsHtmlMarkup(text: string): boolean {
  return HTML_TAG_RE.test(text);
}

export function isLikelySpamContent(text: string, name = ""): boolean {
  const combined = `${name} ${text}`;
  const urls = combined.match(URL_IN_TEXT_RE);
  if (urls && urls.length >= 1) {
    return true;
  }
  if (REPEATED_CHAR_RE.test(text)) {
    return true;
  }
  return false;
}

export const EnquiryPayloadSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .min(1, ENQUIRY_GENERIC_REJECT_MESSAGE)
      .max(120, ENQUIRY_GENERIC_REJECT_MESSAGE),
    name: z
      .string()
      .trim()
      .min(2, "Please enter your name (at least 2 characters).")
      .max(100, "Name must be 100 characters or fewer."),
    phone: z
      .string()
      .trim()
      .max(30, "Phone number is too long.")
      .optional()
      .or(z.literal("")),
    email: z
      .string()
      .trim()
      .max(160, "Email address is too long.")
      .optional()
      .or(z.literal("")),
    preferredDate: z
      .string()
      .trim()
      .max(30, "Preferred date is invalid.")
      .optional()
      .or(z.literal("")),
    message: z
      .string()
      .trim()
      .min(10, "Please enter a brief message (at least 10 characters).")
      .max(1500, "Message must be 1,500 characters or fewer."),
    language: z.string().trim().max(10).optional().default("en"),
    companyWebsite: z.string().max(200).optional().default(""),
    startedAt: z.number().finite().optional(),
  })
  .superRefine((val, ctx) => {
    const phone = val.phone?.trim() ?? "";
    const email = val.email?.trim() ?? "";

    if (!phone && !email) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["phone"],
        message: "Please provide a phone number or an email address.",
      });
    }

    if (phone && !isPlausiblePhone(phone)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["phone"],
        message: "Please enter a valid phone number.",
      });
    }

    if (email && !z.string().email().safeParse(email).success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["email"],
        message: "Please enter a valid email address.",
      });
    }

    if (val.preferredDate?.trim()) {
      const dateVal = val.preferredDate.trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateVal)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["preferredDate"],
          message: "Preferred date must be in YYYY-MM-DD format.",
        });
      }
    }

    if (
      containsHtmlMarkup(val.name) ||
      containsHtmlMarkup(val.message) ||
      containsHtmlMarkup(phone) ||
      containsHtmlMarkup(email)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["message"],
        message: "HTML tags are not permitted in enquiry fields.",
      });
    }
  });

export type ValidatedEnquiryInput = {
  slug: string;
  name: string;
  phone: string | null;
  email: string | null;
  preferredDate: string | null;
  message: string;
  language: string;
};

export type EnquiryGuardResult =
  | { ok: true; data: ValidatedEnquiryInput }
  | { ok: false; silent: boolean; status: number; error: string };

export function evaluateEnquiryAbuseAndValidate(
  rawInput: unknown,
  options?: { nowMs?: number }
): EnquiryGuardResult {
  const nowMs = options?.nowMs ?? Date.now();
  const obj =
    rawInput && typeof rawInput === "object"
      ? (rawInput as Record<string, unknown>)
      : null;

  if (!obj) {
    return {
      ok: false,
      silent: false,
      status: 400,
      error: "Invalid request payload.",
    };
  }

  // Honeypot check (quiet rejection — do not reveal rule)
  if (typeof obj.companyWebsite === "string" && obj.companyWebsite.trim().length > 0) {
    return {
      ok: false,
      silent: true,
      status: 400,
      error: ENQUIRY_GENERIC_REJECT_MESSAGE,
    };
  }

  // Minimum time-to-submit check (quiet rejection — do not reveal rule)
  if (typeof obj.startedAt !== "number" || !Number.isFinite(obj.startedAt)) {
    return {
      ok: false,
      silent: true,
      status: 400,
      error: ENQUIRY_GENERIC_REJECT_MESSAGE,
    };
  }
  const elapsed = nowMs - obj.startedAt;
  if (elapsed < ENQUIRY_MIN_SUBMIT_MS || elapsed > 24 * 60 * 60 * 1000) {
    return {
      ok: false,
      silent: true,
      status: 400,
      error: ENQUIRY_GENERIC_REJECT_MESSAGE,
    };
  }

  const parsed = EnquiryPayloadSchema.safeParse(obj);
  if (!parsed.success) {
    return {
      ok: false,
      silent: false,
      status: 400,
      error:
        parsed.error.issues[0]?.message ||
        "Please check your enquiry details and try again.",
    };
  }

  const data = parsed.data;
  if (isLikelySpamContent(data.message, data.name)) {
    return {
      ok: false,
      silent: true,
      status: 400,
      error: ENQUIRY_GENERIC_REJECT_MESSAGE,
    };
  }

  return {
    ok: true,
    data: {
      slug: data.slug,
      name: data.name.trim(),
      phone: data.phone?.trim() || null,
      email: data.email?.trim() || null,
      preferredDate: data.preferredDate?.trim() || null,
      message: data.message.trim(),
      language: data.language?.trim() || "en",
    },
  };
}

export class EnquiryRateLimiter {
  private ipHits = new Map<string, number[]>();
  private recentHashes = new Map<string, number>();

  checkAndConsume(params: {
    ip: string;
    siteId: string;
    message: string;
    siteDailyCount: number;
    nowMs?: number;
  }): { allowed: boolean } {
    const now = params.nowMs ?? Date.now();
    const hourAgo = now - 60 * 60 * 1000;
    const tenMinAgo = now - 10 * 60 * 1000;

    // 1. Daily cap per site (from persisted count)
    if (params.siteDailyCount >= ENQUIRY_MAX_PER_SITE_PER_DAY) {
      return { allowed: false };
    }

    // 2. Per-IP hourly rate limit
    const ipKey = params.ip || "unknown";
    const prevHits = (this.ipHits.get(ipKey) ?? []).filter((ts) => ts > hourAgo);
    if (prevHits.length >= ENQUIRY_MAX_PER_IP_PER_HOUR) {
      this.ipHits.set(ipKey, prevHits);
      return { allowed: false };
    }

    // 3. Repeated identical content to same site within 10 minutes
    const normalized = params.message.trim().toLowerCase().replace(/\s+/g, " ");
    const contentKey = `${params.siteId}:${normalized}`;
    for (const [k, ts] of this.recentHashes.entries()) {
      if (ts <= tenMinAgo) this.recentHashes.delete(k);
    }
    const existingTs = this.recentHashes.get(contentKey);
    if (existingTs && existingTs > tenMinAgo) {
      return { allowed: false };
    }

    prevHits.push(now);
    this.ipHits.set(ipKey, prevHits);
    this.recentHashes.set(contentKey, now);
    return { allowed: true };
  }

  reset() {
    this.ipHits.clear();
    this.recentHashes.clear();
  }
}
