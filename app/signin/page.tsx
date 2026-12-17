import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { SignInForm } from "@/components/auth/SignInForm";
import { Footer } from "@/components/layout/Footer";
import { BrandMark } from "@/components/ui/BrandMark";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { isGoogleAuthConfigured } from "@/lib/auth/google";
import { getCurrentUser, safeNextPath } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const [{ next, error }, user, t] = await Promise.all([
    searchParams,
    getCurrentUser(),
    getTranslations("SignIn"),
  ]);
  const nextPath = safeNextPath(next);
  if (user) redirect(nextPath);

  const configured = isGoogleAuthConfigured();
  const errorMap: Record<string, string> = {
    not_configured: t("errNotConfigured"),
    cancelled: t("errCancelled"),
    state: t("errState"),
    failed: t("errFailed"),
  };
  const message = error ? (errorMap[error] ?? errorMap.failed ?? null) : null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="h-16 border-b border-border bg-surface flex items-center justify-between px-4 sm:px-6 lg:px-12">
        <BrandMark href="/" size="sm" />
        <LanguageSwitcher variant="header" />
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <SignInForm
          nextPath={nextPath}
          googleConfigured={configured}
          initialError={message}
        />
      </main>
      <Footer />
    </div>
  );
}
