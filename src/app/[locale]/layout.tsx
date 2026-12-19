import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import "../globals.css";
import SiteFooter from "@/components/SiteFooter";
import { Anton, Inter, Yellowtail } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import ThemeSync from "@/components/ThemeSync";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { ViewTransition } from "react";
import { SpeedInsights } from "@vercel/speed-insights/next";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const inter = Inter({ subsets: ["latin"], variable: "--font-body" });
const yellowtail = Yellowtail({ weight: "400", subsets: ["latin"], variable: "--font-yellowtail" });

type Props = {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: Omit<Props, "children">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    metadataBase: new URL(SITE_URL),
    title: t("title"),
    description: t("description"),
    applicationName: SITE_NAME,
    openGraph: {
      siteName: SITE_NAME,
      type: "website",
      locale: locale === "ca" ? "ca_ES" : "es_ES",
      title: t("title"),
      description: t("description"),
    },
    twitter: { card: "summary_large_image" },
    verification: { google: "5LRwLrUcDMaG0wqQzw_bG3zI8x6hGkuY3DpAuGmYUm4" },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
    const { locale } = await params;
    if (!hasLocale(routing.locales, locale)) notFound();
    setRequestLocale(locale);

    return (
      <html
        lang={locale}
        data-theme="light"
        suppressHydrationWarning
        className={`${anton.variable} ${inter.variable} ${yellowtail.variable}`}
      >
        <body className="min-h-screen bg-page font-sans text-fg antialiased">
          <ThemeSync />
          <NextIntlClientProvider>
            <SiteHeader />
            <ViewTransition>{children}</ViewTransition>
            <SiteFooter />
          </NextIntlClientProvider>
          <SpeedInsights />
        </body>
      </html>
    );
}