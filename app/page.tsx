import Link from "next/link";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { MarketingHeader } from "@/components/layout/MarketingHeader";
import { Footer } from "@/components/layout/Footer";
import { LandingSearchForm } from "@/components/landing/LandingSearchForm";
import { HeroBeforeAfter } from "@/components/landing/HeroBeforeAfter";
import { ComparisonPreviewCard } from "@/components/landing/ComparisonPreviewCard";
import { TemplateThumb } from "@/components/templates/TemplateThumb";
import { Chip } from "@/components/ui/Chip";
import { getCurrentUser } from "@/lib/auth/session";
import { TEMPLATE_LIST, getTemplate } from "@/lib/templates/registry";

export const dynamic = "force-dynamic";

export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const [{ template }, user, t] = await Promise.all([
    searchParams,
    getCurrentUser(),
    getTranslations("Landing"),
  ]);
  const chosen = getTemplate(template);

  const steps = [
    { n: "01", title: t("steps.s1Title"), body: t("steps.s1Body") },
    { n: "02", title: t("steps.s2Title"), body: t("steps.s2Body") },
    { n: "03", title: t("steps.s3Title"), body: t("steps.s3Body") },
    { n: "04", title: t("steps.s4Title"), body: t("steps.s4Body") },
  ];

  const pricingTiers = [
    {
      name: t("pricing.freeName"),
      price: t("pricing.freePrice"),
      description: t("pricing.freeDesc"),
      features: [
        t("pricing.freeF1"),
        t("pricing.freeF2"),
        t("pricing.freeF3"),
      ],
      highlighted: false,
    },
    {
      name: t("pricing.starterName"),
      price: t("pricing.starterPrice"),
      badge: t("pricing.mostPopular"),
      description: t("pricing.starterDesc"),
      features: [
        t("pricing.starterF1"),
        t("pricing.starterF2"),
        t("pricing.starterF3"),
        t("pricing.starterF4"),
      ],
      highlighted: true,
    },
    {
      name: t("pricing.growthName"),
      price: t("pricing.growthPrice"),
      description: t("pricing.growthDesc"),
      features: [
        t("pricing.growthF1"),
        t("pricing.growthF2"),
        t("pricing.growthF3"),
        t("pricing.growthF4"),
      ],
      highlighted: false,
    },
  ];

  const faqs = [
    { q: t("faqs.q1"), a: t("faqs.a1") },
    { q: t("faqs.q2"), a: t("faqs.a2") },
    { q: t("faqs.q3"), a: t("faqs.a3") },
    { q: t("faqs.q4"), a: t("faqs.a4") },
    { q: t("faqs.q5"), a: t("faqs.a5") },
    { q: t("faqs.q6"), a: t("faqs.a6") },
    { q: t("faqs.q7"), a: t("faqs.a7") },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-text-body">
      <MarketingHeader user={user} />

      <main className="flex-1 pt-20">
        {/* Hero */}
        <section className="px-4 sm:px-6 lg:px-12 pt-12 pb-20 lg:pt-16 lg:pb-24 border-b border-border">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col items-start space-y-6 min-w-0">
              <Chip variant="teal" pill className="px-3.5 py-1.5 tracking-wide uppercase">
                <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                {t("heroChip")}
              </Chip>

              <h1 className="text-headline-xl lg:text-[48px] lg:leading-[56px] font-bold text-text-primary tracking-tight">
                {t("heroTitle")}
              </h1>

              <p className="text-base sm:text-lg text-text-secondary max-w-xl leading-relaxed">
                {t("heroSubtitle")}
              </p>

              <LandingSearchForm
                id="build"
                variant="hero"
                signedIn={Boolean(user)}
                template={chosen?.id ?? null}
              />

              <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs font-medium text-text-secondary pt-1">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" strokeWidth={1.5} />
                  <span>{t("heroFact1")}</span>
                </div>
                <span className="text-border">•</span>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" strokeWidth={1.5} />
                  <span>{t("heroFact2")}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 min-w-0">
              <HeroBeforeAfter />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="py-16 bg-surface border-b border-border px-4 sm:px-6 lg:px-12">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-headline-lg text-text-primary text-center mb-10">
              {t("stepsHeading")}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {steps.map((step) => (
                <div key={step.n} className="flex items-start gap-4 p-4">
                  <div className="w-10 h-10 rounded-[10px] bg-teal-tint-alt text-primary-on-tint flex items-center justify-center shrink-0 font-headline font-bold text-sm">
                    {step.n}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-headline font-semibold text-base text-text-primary mb-1">
                      {step.title}
                    </h3>
                    <p className="text-sm text-text-secondary leading-relaxed">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Side-by-Side Comparison */}
        <section className="py-20 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto w-full border-b border-border">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-headline-lg text-text-primary mb-3">
              {t("compareHeading")}
            </h2>
            <p className="text-base text-text-secondary">
              {t("compareSubtitle")}
            </p>
          </div>
          <ComparisonPreviewCard />
        </section>

        {/* Templates */}
        <section id="templates" className="py-20 bg-surface border-b border-border px-4 sm:px-6 lg:px-12 scroll-mt-20">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-headline-lg text-text-primary mb-3">
                {t("templatesHeading")}
              </h2>
              <p className="text-base text-text-secondary">
                {t("templatesSubtitle")}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {TEMPLATE_LIST.map((tpl) => {
                const selected = chosen?.id === tpl.id;
                return (
                  <article
                    key={tpl.id}
                    className={`bg-surface rounded-card overflow-hidden flex flex-col border transition-colors ${
                      selected ? "border-primary ring-2 ring-primary/20" : "border-border hover:border-primary/40"
                    }`}
                  >
                    <Link
                      href={`/templates/${tpl.id}`}
                      aria-label={t("previewAria", { name: tpl.name })}
                      className="block border-b border-border"
                    >
                      <TemplateThumb spec={tpl} className="border-0" />
                    </Link>
                    <div className="p-5 flex flex-col gap-3 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-headline-sm text-text-primary">{tpl.name}</h3>
                          <p className="text-xs text-text-secondary mt-0.5">{tpl.bestFor}</p>
                        </div>
                        <Chip variant="subtle" className="shrink-0 whitespace-nowrap">
                          {t("sampleDesign")}
                        </Chip>
                      </div>
                      <p className="text-sm text-text-secondary leading-relaxed flex-1">
                        {tpl.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Link
                          href={`/?template=${tpl.id}#build`}
                          scroll
                          className="flex-1 min-w-[140px] text-center bg-primary text-white px-4 py-2.5 rounded-[10px] text-sm font-semibold hover:bg-primary-hover transition-colors"
                        >
                          {selected ? t("selected") : t("useThisTemplate")}
                        </Link>
                        <Link
                          href={`/templates/${tpl.id}`}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-[10px] border border-border text-sm font-medium text-text-primary hover:bg-surface-subtle transition-colors"
                        >
                          {t("preview")}
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <p className="text-center text-xs text-text-secondary mt-8">
              {t("templatesDisclaimer")}
            </p>
          </div>
        </section>

        {/* Pricing Preview */}
        <section
          id="pricing"
          className="py-20 bg-surface border-b border-border px-4 sm:px-6 lg:px-12"
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-headline-lg text-text-primary mb-3">
                {t("pricingHeading")}
              </h2>
              <p className="text-base text-text-secondary mb-5">
                {t("pricingSubtitle")}
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-teal-tint border border-primary/20 text-xs font-medium text-primary-on-tint">
                {t("pricingNotice")}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {pricingTiers.map((tier) => (
                <div
                  key={tier.name}
                  className={`bg-surface p-8 rounded-card flex flex-col justify-between relative ${
                    tier.highlighted
                      ? "border-2 border-primary"
                      : "border border-border"
                  }`}
                >
                  {tier.badge && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                      {tier.badge}
                    </div>
                  )}
                  <div>
                    <h3 className="text-headline-sm text-text-primary mb-2">
                      {tier.name}
                    </h3>
                    <p className="text-sm text-text-secondary mb-6 leading-relaxed">
                      {tier.description}
                    </p>
                    <div className="font-headline font-bold text-4xl text-text-primary mb-6">
                      {tier.price}{" "}
                      <span className="text-sm font-normal text-text-secondary">
                        {t("perMonth")}
                      </span>
                    </div>
                    <ul className="space-y-3 text-sm text-text-secondary mb-8">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check
                            className="w-4 h-4 text-primary shrink-0 mt-0.5"
                            strokeWidth={1.5}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="w-full bg-surface-subtle border border-border text-text-secondary py-3 rounded-[10px] text-sm font-medium cursor-not-allowed opacity-80"
                  >
                    {t("comingSoon")}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section
          id="faq"
          className="py-20 px-4 sm:px-6 lg:px-12 max-w-4xl mx-auto w-full"
        >
          <div className="text-center mb-12">
            <h2 className="text-headline-lg text-text-primary mb-3">
              {t("faqHeading")}
            </h2>
            <p className="text-base text-text-secondary">
              {t("faqSubtitle")}
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((item) => (
              <details
                key={item.q}
                className="bg-surface border border-border p-6 rounded-card group"
              >
                <summary className="flex justify-between items-center gap-4 font-headline font-semibold text-base text-text-primary cursor-pointer list-none">
                  <span>{item.q}</span>
                  <ChevronDown
                    className="w-5 h-5 text-text-secondary shrink-0 transition-transform group-open:rotate-180"
                    strokeWidth={1.5}
                  />
                </summary>
                <p className="text-sm text-text-secondary mt-4 leading-relaxed">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-20 bg-primary text-white px-4 sm:px-6 lg:px-12 text-center">
          <div className="max-w-3xl mx-auto flex flex-col items-center space-y-6">
            <h2 className="font-headline font-bold text-3xl sm:text-4xl text-white tracking-tight">
              {t("ctaHeading")}
            </h2>
            <p className="text-base text-white/85 max-w-xl leading-relaxed">
              {t("ctaBody")}
            </p>
            <LandingSearchForm
              variant="cta"
              signedIn={Boolean(user)}
              template={chosen?.id ?? null}
            />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
