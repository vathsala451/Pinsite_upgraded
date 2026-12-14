import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { MarketingHeader } from "@/components/layout/MarketingHeader";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function PrivacyPage() {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <MarketingHeader user={user} />

      <main className="flex-1 pt-28 pb-20 px-4 sm:px-6 lg:px-12">
        <div className="max-w-3xl mx-auto space-y-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Back to Pinsite</span>
          </Link>

          <div className="bg-surface border border-border rounded-card p-6 sm:p-10 shadow-soft space-y-6">
            <div className="space-y-3 border-b border-border pb-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-warning-tint text-text-primary border border-warning/30">
                <Shield className="w-3.5 h-3.5 text-warning" strokeWidth={1.5} />
                Draft: owner to review before public launch
              </span>
              <h1 className="font-headline font-bold text-3xl text-text-primary tracking-tight">
                Privacy Policy
              </h1>
              <p className="text-sm text-text-secondary leading-relaxed">
                Plain-language summary of how Pinsite handles account data,
                Google Business Profile details, and customer enquiry form submissions.
              </p>
            </div>

            <section className="space-y-2">
              <h2 className="font-headline font-semibold text-lg text-text-primary">
                1. Visitor Enquiries (What is stored &amp; why)
              </h2>
              <p className="text-sm text-text-body leading-relaxed">
                When a visitor submits an enquiry form on a Pinsite business
                website, Pinsite stores only the details the visitor submits:
                name, phone number and/or email address, optional preferred date
                (when applicable), message, submission time, page language, and
                email delivery status. We store this in the website&apos;s
                database so enquiries are never lost if an email notification fails
                or is delayed, and so the business owner can read and respond from
                their Enquiries inbox.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-headline font-semibold text-lg text-text-primary">
                2. Who Sees Enquiry Data
              </h2>
              <p className="text-sm text-text-body leading-relaxed">
                Enquiry submissions are private to the authenticated owner of
                that Pinsite website. Other Pinsite users cannot view them, and
                visitor messages or contact details are never shown publicly on
                the website. When Resend email alerts are enabled, the enquiry
                is emailed exclusively to the site owner&apos;s verified Google
                account email, with the visitor&apos;s email (if provided) set as
                Reply-To.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-headline font-semibold text-lg text-text-primary">
                3. Retention &amp; Deletion
              </h2>
              <p className="text-sm text-text-body leading-relaxed">
                Enquiries stay in the business owner&apos;s Enquiries inbox until
                the owner deletes individual enquiries or deletes the website.
                Deleting a website permanently deletes all stored enquiries
                associated with that website.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-headline font-semibold text-lg text-text-primary">
                4. Google Maps, Places &amp; Account Sign-In
              </h2>
              <p className="text-sm text-text-body leading-relaxed">
                Business details, opening hours, photos, and reviews displayed on
                published websites come from the official Google Places API and
                owner edits. Map embeds use Google Maps Embed API with Google
                attribution. Account authentication uses signed HTTP-only session
                cookies.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
