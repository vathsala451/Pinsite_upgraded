import { Resend } from "resend";
import { escapeHtml, sanitizeEmailHeader } from "./validation.ts";

export interface EnquiryEmailPayload {
  enquiryId: string;
  siteId: string;
  siteName: string;
  siteUrl: string;
  ownerVerifiedEmail: string | null;
  visitorName: string;
  visitorPhone: string | null;
  visitorEmail: string | null;
  preferredDate: string | null;
  message: string;
  language: string;
}

export type EnquiryEmailDeliveryStatus = "sent" | "failed" | "skipped";

export interface EnquiryEmailResult {
  status: EnquiryEmailDeliveryStatus;
  attempts: number;
  error?: string;
  messageId?: string;
}

export type ResendSendFn = (input: {
  from: string;
  to: string[];
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}) => Promise<{ id?: string; error?: string | null }>;

export function buildEnquiryEmailContent(payload: EnquiryEmailPayload): {
  subject: string;
  text: string;
  html: string;
} {
  const safeSiteName = sanitizeEmailHeader(payload.siteName) || "your business";
  const subject = `New website enquiry for ${safeSiteName}`;

  const textLines = [
    `You have a new enquiry from your Pinsite website (${payload.siteUrl}).`,
    "",
    `Business: ${safeSiteName}`,
    `Visitor name: ${payload.visitorName}`,
    payload.visitorPhone ? `Phone: ${payload.visitorPhone}` : null,
    payload.visitorEmail ? `Email: ${payload.visitorEmail}` : null,
    payload.preferredDate ? `Preferred date: ${payload.preferredDate}` : null,
    `Language: ${payload.language}`,
    "",
    "Message:",
    payload.message,
    "",
    "---",
    `Sent from your Pinsite website: ${payload.siteUrl}`,
  ].filter((line): line is string => line !== null);

  const htmlMessage = escapeHtml(payload.message).replace(/\n/g, "<br />");
  const safeSiteHtml = escapeHtml(safeSiteName);
  const safeUrlHtml = escapeHtml(payload.siteUrl);

  const html = [
    `<div style="font-family:Inter,Arial,sans-serif;color:#0F172A;background:#F7F9FB;padding:24px;">`,
    `<div style="max-width:580px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;padding:24px;">`,
    `<p style="margin:0 0 8px;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:#0F766E;">Pinsite Enquiry</p>`,
    `<h1 style="margin:0 0 16px;font-size:20px;line-height:1.3;color:#0F172A;">New enquiry for ${safeSiteHtml}</h1>`,
    `<table style="width:100%;border-collapse:collapse;margin-bottom:16px;font-size:14px;">`,
    `<tr><td style="padding:6px 0;color:#475569;width:130px;"><strong>Name</strong></td><td style="padding:6px 0;color:#0F172A;">${escapeHtml(payload.visitorName)}</td></tr>`,
    payload.visitorPhone
      ? `<tr><td style="padding:6px 0;color:#475569;"><strong>Phone</strong></td><td style="padding:6px 0;color:#0F172A;">${escapeHtml(payload.visitorPhone)}</td></tr>`
      : "",
    payload.visitorEmail
      ? `<tr><td style="padding:6px 0;color:#475569;"><strong>Email</strong></td><td style="padding:6px 0;color:#0F172A;">${escapeHtml(payload.visitorEmail)}</td></tr>`
      : "",
    payload.preferredDate
      ? `<tr><td style="padding:6px 0;color:#475569;"><strong>Preferred date</strong></td><td style="padding:6px 0;color:#0F172A;">${escapeHtml(payload.preferredDate)}</td></tr>`
      : "",
    `<tr><td style="padding:6px 0;color:#475569;"><strong>Language</strong></td><td style="padding:6px 0;color:#0F172A;">${escapeHtml(payload.language)}</td></tr>`,
    `</table>`,
    `<div style="padding:14px 16px;background:#F7F9FB;border:1px solid #E2E8F0;border-radius:8px;font-size:14px;line-height:1.6;color:#0F172A;">${htmlMessage}</div>`,
    `<p style="margin:18px 0 0;font-size:12px;color:#475569;">This message came from your Pinsite website (<a href="${safeUrlHtml}" style="color:#0F766E;">${safeUrlHtml}</a>).</p>`,
    `</div>`,
    `</div>`,
  ].join("");

  return {
    subject,
    text: textLines.join("\n"),
    html,
  };
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createDefaultSendFn(apiKey: string): ResendSendFn {
  const resend = new Resend(apiKey);
  return async (input) => {
    const res = await resend.emails.send({
      from: input.from,
      to: input.to,
      replyTo: input.replyTo,
      subject: input.subject,
      text: input.text,
      html: input.html,
    });
    if (res.error) {
      return { error: res.error.message || "Email provider rejected the request." };
    }
    return { id: res.data?.id };
  };
}

export async function sendEnquiryNotificationWithRetry(
  payload: EnquiryEmailPayload,
  options?: {
    apiKey?: string;
    fromEmail?: string;
    maxAttempts?: number;
    backoffMs?: number[];
    sendFn?: ResendSendFn;
    sleepFn?: (ms: number) => Promise<void>;
  }
): Promise<EnquiryEmailResult> {
  const recipient = payload.ownerVerifiedEmail?.trim();
  if (!recipient) {
    return {
      status: "skipped",
      attempts: 0,
      error: "Owner does not have a verified Google account email on file.",
    };
  }

  const fromEmail = (
    options?.fromEmail ??
    process.env.ENQUIRY_FROM_EMAIL ??
    ""
  ).trim();
  const apiKey = (options?.apiKey ?? process.env.RESEND_API_KEY ?? "").trim();

  if (!options?.sendFn && (!apiKey || !fromEmail)) {
    return {
      status: "skipped",
      attempts: 0,
      error: "Email sending is not configured on the server.",
    };
  }

  if (!fromEmail) {
    return {
      status: "skipped",
      attempts: 0,
      error: "ENQUIRY_FROM_EMAIL is missing.",
    };
  }

  const maxAttempts = Math.max(1, options?.maxAttempts ?? 3);
  const backoffMs = options?.backoffMs ?? [300, 900];
  const sleep = options?.sleepFn ?? defaultSleep;
  const sendFn = options?.sendFn ?? createDefaultSendFn(apiKey);
  const content = buildEnquiryEmailContent(payload);

  let lastError = "Email delivery failed.";

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const result = await sendFn({
        from: fromEmail,
        to: [recipient],
        replyTo: payload.visitorEmail?.trim() || undefined,
        subject: content.subject,
        text: content.text,
        html: content.html,
      });

      if (!result.error) {
        return {
          status: "sent",
          attempts: attempt,
          messageId: result.id,
        };
      }
      lastError = result.error.slice(0, 200);
    } catch (err) {
      lastError = (err instanceof Error ? err.message : "Unexpected email error.").slice(
        0,
        200
      );
    }

    if (attempt < maxAttempts) {
      const delay = backoffMs[attempt - 1] ?? backoffMs[backoffMs.length - 1] ?? 500;
      await sleep(delay);
    }
  }

  // Log failure without secrets or message bodies
  console.warn(
    `[Pinsite enquiries] Email notification failed for siteId=${payload.siteId} enquiryId=${payload.enquiryId} after ${maxAttempts} attempts: ${lastError}`
  );

  return {
    status: "failed",
    attempts: maxAttempts,
    error: lastError,
  };
}
