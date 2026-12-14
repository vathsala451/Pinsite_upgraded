import Link from "next/link";
import { AlertTriangle, ArrowLeft, Shield } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Footer } from "@/components/layout/Footer";
import { MarketingHeader } from "@/components/layout/MarketingHeader";
import { normalizeAppLocale } from "@/i18n/config";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function PrivacyPage() {
  const [user, rawLocale, t] = await Promise.all([
    getCurrentUser(),
    getLocale(),
    getTranslations("Privacy"),
  ]);
  const locale = normalizeAppLocale(rawLocale);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <MarketingHeader user={user} />

      <main className="flex-1 pt-28 pb-20 px-4 sm:px-6 lg:px-12">
        <div className="max-w-3xl mx-auto space-y-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            <span>{t("backToPinsite")}</span>
          </Link>

          <div className="bg-surface border border-border rounded-card p-6 sm:p-10 shadow-soft space-y-6">
            <div className="space-y-3 border-b border-border pb-6">
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-warning-tint text-text-primary border border-warning/30">
                  <Shield className="w-3.5 h-3.5 text-warning shrink-0" strokeWidth={1.5} />
                  <span>{t("draftBadge")}</span>
                </span>
              </div>

              {locale !== "en" && (
                <div
                  role="note"
                  className="flex items-start gap-2.5 p-3.5 rounded-[10px] bg-warning-tint border border-warning/30 text-xs font-medium text-text-primary leading-relaxed"
                >
                  <AlertTriangle
                    className="w-4 h-4 text-warning shrink-0 mt-0.5"
                    strokeWidth={1.5}
                  />
                  <span>{t("translationReviewNotice")}</span>
                </div>
              )}

              <h1 className="font-headline font-bold text-3xl text-text-primary tracking-tight">
                {t("title")}
              </h1>
              <p className="text-sm text-text-secondary leading-relaxed">
                {t("intro")}
              </p>
            </div>

            <section className="space-y-2">
              <h2 className="font-headline font-semibold text-lg text-text-primary">
                {t("s1Title")}
              </h2>
              <p className="text-sm text-text-body leading-relaxed">
                {t("s1Body")}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-headline font-semibold text-lg text-text-primary">
                {t("s2Title")}
              </h2>
              <p className="text-sm text-text-body leading-relaxed">
                {t("s2Body")}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-headline font-semibold text-lg text-text-primary">
                {t("s3Title")}
              </h2>
              <p className="text-sm text-text-body leading-relaxed">
                {t("s3Body")}
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-headline font-semibold text-lg text-text-primary">
                {t("s4Title")}
              </h2>
              <p className="text-sm text-text-body leading-relaxed">
                {t("s4Body")}
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
