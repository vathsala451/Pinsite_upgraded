import type { Metadata } from "next";
import { headers } from "next/headers";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import {
  Cormorant_Garamond,
  Fraunces,
  Inter,
  Libre_Baskerville,
  Manrope,
  Noto_Sans_Devanagari,
  Noto_Sans_Kannada,
  Noto_Sans_Tamil,
  Noto_Sans_Telugu,
  Oswald,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import { normalizeAppLocale } from "@/i18n/config";
import { isSiteLocale } from "@/lib/site/languages";
import { getEnvStatus } from "@/lib/env";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const oswald = Oswald({
  subsets: ["latin"],
  variable: "--font-oswald",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const libreBaskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-baskerville",
  display: "swap",
});

const notoSansKannada = Noto_Sans_Kannada({
  subsets: ["kannada"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-kannada",
  display: "swap",
  preload: false,
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-devanagari",
  display: "swap",
  preload: false,
});

const notoSansTamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  variable: "--font-noto-tamil",
  display: "swap",
  preload: false,
});

const notoSansTelugu = Noto_Sans_Telugu({
  subsets: ["telugu"],
  variable: "--font-noto-telugu",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Pinsite — Turn your Google Maps listing into a real website",
  description:
    "Real Google Places photos, hours, and reviews turned into a clean, category-specific website.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  getEnvStatus();
  const locale = normalizeAppLocale(await getLocale());
  const messages = await getMessages();
  const hdrs = await headers();
  const siteLangHeader = hdrs.get("x-pinsite-site-locale");
  const htmlLang = isSiteLocale(siteLangHeader) ? siteLangHeader : locale;
  const localeFontVar =
    htmlLang === "kn"
      ? ` ${notoSansKannada.variable}`
      : htmlLang === "hi"
        ? ` ${notoSansDevanagari.variable}`
        : htmlLang === "ta"
          ? ` ${notoSansTamil.variable}`
          : htmlLang === "te"
            ? ` ${notoSansTelugu.variable}`
            : "";

  return (
    <html
      lang={htmlLang}
      className={`${plusJakartaSans.variable} ${inter.variable} ${fraunces.variable} ${cormorantGaramond.variable} ${playfairDisplay.variable} ${oswald.variable} ${manrope.variable} ${spaceGrotesk.variable} ${libreBaskerville.variable}${localeFontVar}`}
    >
      <body className="min-h-screen bg-background font-body text-text-body antialiased selection:bg-primary/15 selection:text-primary">
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
