import Link from "next/link";
import { BrandMark } from "@/components/ui/BrandMark";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-surface border-t border-border py-12 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <BrandMark href="/" size="sm" />
        <div className="flex items-center gap-6 text-sm text-text-secondary font-medium">
          <span>Built with Pinsite</span>
          <Link href="/privacy" className="hover:text-primary transition-colors">
            Privacy
          </Link>
        </div>
        <div className="text-sm text-text-secondary">
          © {year} Pinsite. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
