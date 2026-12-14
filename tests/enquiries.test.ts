import assert from "node:assert/strict";
import test from "node:test";
import { WebsiteConfigSchema } from "../lib/ai/schema.ts";
import {
  buildEnquiryEmailContent,
  sendEnquiryNotificationWithRetry,
} from "../lib/enquiries/email.ts";
import {
  ENQUIRY_GENERIC_REJECT_MESSAGE,
  ENQUIRY_MAX_PER_IP_PER_HOUR,
  ENQUIRY_MAX_PER_SITE_PER_DAY,
  EnquiryRateLimiter,
  escapeHtml,
  evaluateEnquiryAbuseAndValidate,
} from "../lib/enquiries/validation.ts";
import { getSiteStrings } from "../lib/site/strings.ts";
import { getTemplateSample } from "../lib/templates/samples.ts";

const BASE_NOW = 1_750_000_000_000;

test("evaluateEnquiryAbuseAndValidate accepts valid visitor enquiry", () => {
  const res = evaluateEnquiryAbuseAndValidate(
    {
      slug: "heritage-stay",
      name: "  Asha Rao  ",
      phone: "+91 98765 43210",
      email: "asha@example.com",
      preferredDate: "2026-12-24",
      message: "  Interested in booking two quiet rooms next weekend.  ",
      language: "en",
      companyWebsite: "",
      startedAt: BASE_NOW - 5000,
    },
    { nowMs: BASE_NOW }
  );

  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.data.name, "Asha Rao");
    assert.equal(res.data.phone, "+91 98765 43210");
    assert.equal(res.data.email, "asha@example.com");
    assert.equal(res.data.preferredDate, "2026-12-24");
  }
});

test("evaluateEnquiryAbuseAndValidate requires at least phone or email and rejects HTML", () => {
  const missingContact = evaluateEnquiryAbuseAndValidate(
    {
      slug: "modern-cafe",
      name: "Asha Rao",
      phone: "",
      email: "",
      message: "Do you take group table bookings on Sunday morning?",
      startedAt: BASE_NOW - 5000,
    },
    { nowMs: BASE_NOW }
  );
  assert.equal(missingContact.ok, false);

  const htmlAttempt = evaluateEnquiryAbuseAndValidate(
    {
      slug: "modern-cafe",
      name: "Asha",
      email: "asha@example.com",
      message: "Hello <script>alert(1)</script> world",
      startedAt: BASE_NOW - 5000,
    },
    { nowMs: BASE_NOW }
  );
  assert.equal(htmlAttempt.ok, false);
});

test("honeypot, min submit time, link spam, and repeated chars reject quietly without revealing rule", () => {
  const honeypot = evaluateEnquiryAbuseAndValidate(
    {
      slug: "modern-cafe",
      name: "Bot",
      email: "bot@example.com",
      message: "Legit looking enquiry text here",
      companyWebsite: "http://bot-promo.example",
      startedAt: BASE_NOW - 10_000,
    },
    { nowMs: BASE_NOW }
  );
  assert.equal(honeypot.ok, false);
  if (!honeypot.ok) {
    assert.equal(honeypot.silent, true);
    assert.equal(honeypot.error, ENQUIRY_GENERIC_REJECT_MESSAGE);
  }

  const tooFast = evaluateEnquiryAbuseAndValidate(
    {
      slug: "modern-cafe",
      name: "Fast Bot",
      email: "bot@example.com",
      message: "Legit looking enquiry text here",
      companyWebsite: "",
      startedAt: BASE_NOW - 300,
    },
    { nowMs: BASE_NOW }
  );
  assert.equal(tooFast.ok, false);
  if (!tooFast.ok) {
    assert.equal(tooFast.silent, true);
    assert.equal(tooFast.error, ENQUIRY_GENERIC_REJECT_MESSAGE);
  }

  const linkSpam = evaluateEnquiryAbuseAndValidate(
    {
      slug: "modern-cafe",
      name: "Promo",
      email: "promo@example.com",
      message: "Check out this offer at https://spam-deals.example/win",
      companyWebsite: "",
      startedAt: BASE_NOW - 8000,
    },
    { nowMs: BASE_NOW }
  );
  assert.equal(linkSpam.ok, false);
  if (!linkSpam.ok) {
    assert.equal(linkSpam.silent, true);
    assert.equal(linkSpam.error, ENQUIRY_GENERIC_REJECT_MESSAGE);
  }

  const repeatedChars = evaluateEnquiryAbuseAndValidate(
    {
      slug: "modern-cafe",
      name: "Spammer",
      email: "s@example.com",
      message: "Helloooooooooooooo please reply now",
      companyWebsite: "",
      startedAt: BASE_NOW - 8000,
    },
    { nowMs: BASE_NOW }
  );
  assert.equal(repeatedChars.ok, false);
  if (!repeatedChars.ok) {
    assert.equal(repeatedChars.silent, true);
    assert.equal(repeatedChars.error, ENQUIRY_GENERIC_REJECT_MESSAGE);
  }
});

test("EnquiryRateLimiter enforces per-IP hourly, per-site daily, and duplicate content caps", () => {
  const limiter = new EnquiryRateLimiter();

  // Duplicate identical content to same site rejected
  assert.equal(
    limiter.checkAndConsume({
      ip: "1.2.3.4",
      siteId: "site-1",
      message: "First genuine enquiry message",
      siteDailyCount: 0,
      nowMs: BASE_NOW,
    }).allowed,
    true
  );
  assert.equal(
    limiter.checkAndConsume({
      ip: "5.6.7.8",
      siteId: "site-1",
      message: "  First   genuine enquiry message ",
      siteDailyCount: 1,
      nowMs: BASE_NOW + 1000,
    }).allowed,
    false
  );

  // Per-IP hourly limit (5)
  for (let i = 1; i < ENQUIRY_MAX_PER_IP_PER_HOUR; i++) {
    assert.equal(
      limiter.checkAndConsume({
        ip: "1.2.3.4",
        siteId: `site-${i + 1}`,
        message: `Unique enquiry number ${i}`,
        siteDailyCount: 0,
        nowMs: BASE_NOW + i * 1000,
      }).allowed,
      true
    );
  }
  assert.equal(
    limiter.checkAndConsume({
      ip: "1.2.3.4",
      siteId: "site-99",
      message: "One too many from this IP",
      siteDailyCount: 0,
      nowMs: BASE_NOW + 10_000,
    }).allowed,
    false
  );

  // Per-site daily limit
  assert.equal(
    limiter.checkAndConsume({
      ip: "9.9.9.9",
      siteId: "site-busy",
      message: "Should hit daily site cap",
      siteDailyCount: ENQUIRY_MAX_PER_SITE_PER_DAY,
      nowMs: BASE_NOW,
    }).allowed,
    false
  );
});

test("buildEnquiryEmailContent escapes HTML and avoids visitor-spoofed headers", () => {
  const content = buildEnquiryEmailContent({
    enquiryId: "enq-1",
    siteId: "site-1",
    siteName: "District\r\nBcc: evil@attacker.test",
    siteUrl: "http://localhost:3000/s/district",
    ownerVerifiedEmail: "owner@example.com",
    visitorName: "Rohan <img src=x onerror=alert(1)>",
    visitorPhone: "+91 98765 00000",
    visitorEmail: "rohan@visitor.test",
    preferredDate: "2026-12-20",
    message: "Line 1 & <script>bad</script>\nLine 2",
    language: "en",
  });

  assert.equal(content.subject.includes("\n"), false);
  assert.equal(content.subject.includes("\r"), false);
  assert.equal(content.html.includes("<script>"), false);
  assert.equal(content.html.includes("&lt;script&gt;"), true);
  assert.equal(escapeHtml(`a & <b> "c"`), "a &amp; &lt;b&gt; &quot;c&quot;");
  assert.equal(content.text.includes("Pinsite website"), true);
});

test("sendEnquiryNotificationWithRetry retries failed sends with backoff and verifies From/To/Reply-To", async () => {
  let calls = 0;
  const sleeps: number[] = [];
  let capturedInput: {
    from: string;
    to: string[];
    replyTo?: string;
    subject: string;
  } | null = null;

  const res = await sendEnquiryNotificationWithRetry(
    {
      enquiryId: "enq-retry",
      siteId: "site-1",
      siteName: "Coorg Courtyard",
      siteUrl: "https://pinsite-5282.onrender.com/s/coorg",
      ownerVerifiedEmail: "verified-owner@gmail.com",
      visitorName: "Meera Nair",
      visitorPhone: "+91 98800 11223",
      visitorEmail: "meera@example.com",
      preferredDate: "2026-12-28",
      message: "Looking for two garden cottages.",
      language: "en",
    },
    {
      fromEmail: "Pinsite <enquiries@pinsite.test>",
      maxAttempts: 3,
      backoffMs: [10, 25],
      sleepFn: async (ms) => {
        sleeps.push(ms);
      },
      sendFn: async (input) => {
        calls++;
        capturedInput = input;
        if (calls < 3) {
          return { error: "Temporary Resend 503 error" };
        }
        return { id: "msg_123" };
      },
    }
  );

  assert.equal(res.status, "sent");
  assert.equal(res.attempts, 3);
  assert.deepEqual(sleeps, [10, 25]);
  assert.deepEqual(capturedInput, {
    from: "Pinsite <enquiries@pinsite.test>",
    to: ["verified-owner@gmail.com"],
    replyTo: "meera@example.com",
    subject: "New website enquiry for Coorg Courtyard",
    text: (capturedInput as unknown as { text: string }).text,
    html: (capturedInput as unknown as { html: string }).html,
  });

  // Exhausted failure keeps enquiry graceful and returns failed status
  const failed = await sendEnquiryNotificationWithRetry(
    {
      enquiryId: "enq-fail",
      siteId: "site-1",
      siteName: "Coorg Courtyard",
      siteUrl: "https://pinsite-5282.onrender.com/s/coorg",
      ownerVerifiedEmail: "verified-owner@gmail.com",
      visitorName: "Meera",
      visitorPhone: null,
      visitorEmail: "meera@example.com",
      preferredDate: null,
      message: "Please reply with tariff details.",
      language: "en",
    },
    {
      fromEmail: "Pinsite <enquiries@pinsite.test>",
      maxAttempts: 2,
      backoffMs: [5],
      sleepFn: async () => {},
      sendFn: async () => {
        throw new Error("Simulated Resend outage");
      },
    }
  );
  assert.equal(failed.status, "failed");
  assert.equal(failed.attempts, 2);
  assert.equal(failed.error?.includes("Simulated Resend outage"), true);

  // Missing verified owner Google email skips cleanly
  const noOwnerEmail = await sendEnquiryNotificationWithRetry(
    {
      enquiryId: "enq-no-google",
      siteId: "site-1",
      siteName: "Coorg Courtyard",
      siteUrl: "http://localhost:3000/s/coorg",
      ownerVerifiedEmail: null,
      visitorName: "Meera",
      visitorPhone: "+91 98800 11223",
      visitorEmail: null,
      preferredDate: null,
      message: "Please call me back.",
      language: "en",
    },
    {
      fromEmail: "Pinsite <enquiries@pinsite.test>",
      sendFn: async () => {
        throw new Error("Should not send without verified owner email");
      },
    }
  );
  assert.equal(noOwnerEmail.status, "skipped");
});

test("WebsiteConfig defaults enquiryFormEnabled OFF and template strings load", () => {
  const sample = getTemplateSample("heritage-stay");
  const parsed = WebsiteConfigSchema.parse(sample.config);
  assert.equal(Boolean(parsed.ownerInputs?.enquiryFormEnabled), false);

  const strings = getSiteStrings("en");
  assert.equal(strings.enquiry.successMessage, "Thanks, we'll get back to you");
});
