import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { BrandMark } from "@/components/ui/BrandMark";

export async function Footer() {
  const year = new Date().getFullYear();
  const t = await getTranslations("Footer");

  return (
    <footer className="bg-surface border-t border-border py-12 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <BrandMark href="/" size="sm" />
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-text-secondary font-medium">
          <span>{t("builtWith")}</span>
          <Link href="/privacy" className="hover:text-primary transition-colors">
            {t("privacy")}
          </Link>
        </div>
        <div className="text-sm text-text-secondary">{t("rights", { year })}</div>
      </div>
    </footer>
  );
}
