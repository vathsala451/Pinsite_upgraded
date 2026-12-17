"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, Phone, Send } from "lucide-react";
import type { BusinessCategory } from "@/lib/places/types";
import { getSiteStrings } from "@/lib/site/strings";

export interface EnquiryFormTheme {
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
  onAccent: string;
  radiusClass: string;
  btnRadiusClass: string;
}

export interface EnquiryFormProps {
  siteSlug?: string;
  category: BusinessCategory;
  businessName: string;
  phone?: string;
  telHref: string | null;
  locale?: string;
  theme: EnquiryFormTheme;
  className?: string;
}

type SubmitState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success"; emailSent: boolean }
  | { status: "error"; message: string };

const DATE_ELIGIBLE_CATEGORIES: ReadonlySet<BusinessCategory> = new Set([
  "hotel_stay",
  "salon_spa",
  "clinic",
]);

export function EnquiryForm({
  siteSlug,
  category,
  businessName,
  phone,
  telHref,
  locale = "en",
  theme,
  className = "",
}: EnquiryFormProps) {
  const s = getSiteStrings(locale).enquiry;
  const uid = React.useId();
  const showDate = DATE_ELIGIBLE_CATEGORIES.has(category);

  const [name, setName] = React.useState("");
  const [visitorPhone, setVisitorPhone] = React.useState("");
  const [visitorEmail, setVisitorEmail] = React.useState("");
  const [preferredDate, setPreferredDate] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [companyWebsite, setCompanyWebsite] = React.useState("");
  const [fieldError, setFieldError] = React.useState<string | null>(null);
  const [submitState, setSubmitState] = React.useState<SubmitState>({
    status: "idle",
  });

  const startedAtRef = React.useRef<number>(Date.now());

  const inputStyle: React.CSSProperties = {
    backgroundColor: theme.surfaceAlt,
    color: theme.text,
    borderColor: theme.border,
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    setFieldError(null);

    const trimmedName = name.trim();
    const trimmedPhone = visitorPhone.trim();
    const trimmedEmail = visitorEmail.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setFieldError(s.validationNameRequired);
      return;
    }
    if (!trimmedPhone && !trimmedEmail) {
      setFieldError(s.validationContactRequired);
      return;
    }
    if (trimmedPhone) {
      const digits = trimmedPhone.replace(/\D/g, "");
      if (!/^[+\d\s().-]+$/.test(trimmedPhone) || digits.length < 7 || digits.length > 15) {
        setFieldError(s.validationPhoneInvalid);
        return;
      }
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFieldError(s.validationEmailInvalid);
      return;
    }
    if (trimmedMessage.length < 10) {
      setFieldError(s.validationMessageRequired);
      return;
    }

    if (!siteSlug) {
      setSubmitState({
        status: "error",
        message: s.previewDisabledNote.replace("{slug}", "your-site"),
      });
      return;
    }

    setSubmitState({ status: "submitting" });

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: siteSlug,
          name: trimmedName,
          phone: trimmedPhone,
          email: trimmedEmail,
          preferredDate: showDate ? preferredDate.trim() : "",
          message: trimmedMessage,
          language: locale,
          companyWebsite,
          startedAt: startedAtRef.current,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        emailStatus?: string;
        error?: string;
      } | null;

      if (!res.ok || !data?.ok) {
        setSubmitState({
          status: "error",
          message: data?.error || s.validationGenericError,
        });
        return;
      }

      setSubmitState({
        status: "success",
        emailSent: data.emailStatus === "sent",
      });
      setName("");
      setVisitorPhone("");
      setVisitorEmail("");
      setPreferredDate("");
      setMessage("");
      setCompanyWebsite("");
      startedAtRef.current = Date.now();
    } catch {
      setSubmitState({
        status: "error",
        message: s.validationGenericError,
      });
    }
  }

  function resetForm() {
    setFieldError(null);
    setSubmitState({ status: "idle" });
    startedAtRef.current = Date.now();
  }

  return (
    <div
      id="enquiry-form"
      onClick={(e) => e.stopPropagation()}
      className={`border p-5 sm:p-7 text-left ${theme.radiusClass} ${className}`}
      style={{
        backgroundColor: theme.surface,
        color: theme.text,
        borderColor: theme.border,
      }}
    >
      <div className="space-y-1.5 mb-5">
        <h3 className="text-xl sm:text-2xl font-semibold tracking-tight">
          {s.heading}
        </h3>
        <p className="text-sm leading-relaxed" style={{ color: theme.muted }}>
          {s.subheading}
        </p>
      </div>

      {submitState.status === "success" ? (
        <div
          role="status"
          aria-live="polite"
          className={`p-5 border space-y-4 ${theme.radiusClass}`}
          style={{
            backgroundColor: theme.surfaceAlt,
            borderColor: theme.accent,
          }}
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="w-5 h-5 shrink-0 mt-0.5"
              strokeWidth={1.5}
              style={{ color: theme.accent }}
            />
            <div className="space-y-1">
              <p className="font-semibold text-base">{s.successTitle}</p>
              <p className="text-sm leading-relaxed" style={{ color: theme.muted }}>
                {submitState.emailSent
                  ? s.successMessage
                  : s.savedWithoutEmailMessage}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {!submitState.emailSent && telHref && (
              <a
                href={telHref}
                className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current ${theme.btnRadiusClass}`}
                style={{ backgroundColor: theme.accent, color: theme.onAccent }}
              >
                <Phone className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{phone ? `${s.callActionLabel} (${phone})` : s.callActionLabel}</span>
              </a>
            )}
            <button
              type="button"
              onClick={resetForm}
              className={`px-4 py-2 text-sm font-semibold border transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current ${theme.btnRadiusClass}`}
              style={{ borderColor: theme.border, color: theme.text }}
            >
              {s.sendAnotherLabel}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Honeypot field — hidden from humans and assistive tech */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "-9999px",
              width: "1px",
              height: "1px",
              overflow: "hidden",
            }}
          >
            <label htmlFor={`${uid}-company`}>Company website</label>
            <input
              id={`${uid}-company`}
              type="text"
              name="companyWebsite"
              tabIndex={-1}
              autoComplete="off"
              value={companyWebsite}
              onChange={(e) => setCompanyWebsite(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor={`${uid}-name`}
              className="block text-sm font-medium mb-1.5"
            >
              {s.nameLabel}
            </label>
            <input
              id={`${uid}-name`}
              type="text"
              name="name"
              required
              maxLength={100}
              autoComplete="name"
              placeholder={s.namePlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={submitState.status === "submitting"}
              className={`w-full min-w-0 px-3.5 py-2.5 border text-sm focus:outline-none focus:ring-2 ${theme.btnRadiusClass}`}
              style={inputStyle}
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs" style={{ color: theme.muted }}>
              {s.contactMethodNote}
            </p>
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div className="min-w-0">
                <label
                  htmlFor={`${uid}-phone`}
                  className="block text-sm font-medium mb-1.5"
                >
                  {s.phoneLabel}
                </label>
                <input
                  id={`${uid}-phone`}
                  type="tel"
                  name="phone"
                  maxLength={30}
                  autoComplete="tel"
                  placeholder={s.phonePlaceholder}
                  value={visitorPhone}
                  onChange={(e) => setVisitorPhone(e.target.value)}
                  disabled={submitState.status === "submitting"}
                  className={`w-full min-w-0 px-3.5 py-2.5 border text-sm focus:outline-none focus:ring-2 ${theme.btnRadiusClass}`}
                  style={inputStyle}
                />
              </div>
              <div className="min-w-0">
                <label
                  htmlFor={`${uid}-email`}
                  className="block text-sm font-medium mb-1.5"
                >
                  {s.emailLabel}
                </label>
                <input
                  id={`${uid}-email`}
                  type="email"
                  name="email"
                  maxLength={160}
                  autoComplete="email"
                  placeholder={s.emailPlaceholder}
                  value={visitorEmail}
                  onChange={(e) => setVisitorEmail(e.target.value)}
                  disabled={submitState.status === "submitting"}
                  className={`w-full min-w-0 px-3.5 py-2.5 border text-sm focus:outline-none focus:ring-2 ${theme.btnRadiusClass}`}
                  style={inputStyle}
                />
              </div>
            </div>
          </div>

          {showDate && (
            <div>
              <label
                htmlFor={`${uid}-date`}
                className="block text-sm font-medium mb-1.5"
              >
                {s.dateLabel}
              </label>
              <input
                id={`${uid}-date`}
                type="date"
                name="preferredDate"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                disabled={submitState.status === "submitting"}
                className={`w-full sm:w-auto min-w-0 px-3.5 py-2.5 border text-sm focus:outline-none focus:ring-2 ${theme.btnRadiusClass}`}
                style={inputStyle}
              />
            </div>
          )}

          <div>
            <label
              htmlFor={`${uid}-message`}
              className="block text-sm font-medium mb-1.5"
            >
              {s.messageLabel}
            </label>
            <textarea
              id={`${uid}-message`}
              name="message"
              required
              rows={4}
              maxLength={1500}
              placeholder={s.messagePlaceholder}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={submitState.status === "submitting"}
              aria-describedby={
                fieldError || submitState.status === "error"
                  ? `${uid}-status`
                  : undefined
              }
              aria-invalid={Boolean(fieldError || submitState.status === "error")}
              className={`w-full min-w-0 px-3.5 py-2.5 border text-sm resize-y focus:outline-none focus:ring-2 ${theme.btnRadiusClass}`}
              style={inputStyle}
            />
          </div>

          {(fieldError || submitState.status === "error") && (
            <div
              id={`${uid}-status`}
              role="alert"
              aria-live="assertive"
              className={`p-3.5 border text-sm space-y-2 ${theme.btnRadiusClass}`}
              style={{
                backgroundColor: "#FEF2F2",
                borderColor: "#FECACA",
                color: "#991B1B",
              }}
            >
              <p className="flex items-start gap-2 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>
                  {fieldError ||
                    (submitState.status === "error" ? submitState.message : s.failurePrefix)}
                </span>
              </p>
              {telHref && (
                <p className="text-xs pl-6">
                  {s.callSuggestionPrefix}{" "}
                  <a href={telHref} className="font-semibold underline">
                    {phone || businessName}
                  </a>
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
            <button
              type="submit"
              disabled={submitState.status === "submitting"}
              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-current ${theme.btnRadiusClass}`}
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              {submitState.status === "submitting" ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={1.5} />
              ) : (
                <Send className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              )}
              <span>
                {submitState.status === "submitting"
                  ? s.submittingLabel
                  : s.submitLabel}
              </span>
            </button>
            <p className="text-xs leading-relaxed" style={{ color: theme.muted }}>
              {s.privacyNotePrefix}{" "}
              <Link
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:opacity-80"
              >
                {s.privacyLinkLabel}
              </Link>
              .
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
