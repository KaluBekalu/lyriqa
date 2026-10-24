import type { Metadata } from "next";
import Script from "next/script";
import { Noto_Serif_Ethiopic, Noto_Sans_Ethiopic } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { JsonLd } from "@/components/JsonLd";
import { SITE_URL, SITE_NAME, SITE_TAGLINE, SITE_DESCRIPTION } from "@/lib/site";

const serif = Noto_Serif_Ethiopic({
  variable: "--font-ethiopic-serif",
  subsets: ["latin", "ethiopic"],
  weight: ["400", "500", "600", "700"],
});

const sans = Noto_Sans_Ethiopic({
  variable: "--font-ethiopic-sans",
  subsets: ["latin", "ethiopic"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "am_ET",
    alternateLocale: ["en_US"],
    url: "/",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" },
  },
  formatDetection: { telephone: false },
};

const siteJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    alternateName: SITE_TAGLINE,
    description: SITE_DESCRIPTION,
    inLanguage: ["am", "ti", "om", "en"],
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#org`,
    url: SITE_URL,
    name: SITE_NAME,
    logo: `${SITE_URL}/icon.svg`,
  },
];

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  return (
    <html
      lang={locale}
      className={`${serif.variable} ${sans.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        {/* apply the saved reader-font before first paint to avoid a flash */}
        <Script id="reader-font" strategy="beforeInteractive">
          {`try{var f=localStorage.getItem("lyriqa:font");if(f&&f!=="menbere")document.documentElement.dataset.font=f;}catch(e){}`}
        </Script>
      </head>
      {/* suppress: browser extensions inject inline styles on <body> pre-hydration */}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <JsonLd data={siteJsonLd} />
        <NextIntlClientProvider>
          <SiteHeader />
          <main className="mx-auto w-full max-w-5xl flex-1 px-5">{children}</main>
          <SiteFooter />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
