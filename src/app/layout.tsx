import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Noto_Sans_Ethiopic, Noto_Serif_Ethiopic, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { JsonLd } from "@/components/JsonLd";
import { Analytics } from "@/components/Analytics";
import { SITE_URL, SITE_NAME, SITE_TAGLINE, SITE_DESCRIPTION } from "@/lib/site";
import { APP_SCHEME, IOS_APP_ID } from "@/lib/app-store";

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

// Latin-only faces. next/font emits them with a Latin unicode-range, so they
// sit first in each stack and take only Latin letters, digits and punctuation;
// Ethiopic falls through to the reader face. The Ethiopic fonts' own Latin
// glyphs (Menbere's are typewriter-like) never render.
const latinSans = Inter({
  variable: "--font-latin-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const latinSerif = Source_Serif_4({
  variable: "--font-latin-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
  // Safari's native "Open in the App Store" strip. Song pages add an
  // app-argument so "Open" lands on that song; /admin and the presenter
  // view switch it off in their own metadata.
  itunes: { appId: IOS_APP_ID },
  // App Links (al:ios:url is required or the other two are ignored).
  other: {
    "al:ios:app_store_id": IOS_APP_ID,
    "al:ios:app_name": SITE_NAME,
    "al:ios:url": `${APP_SCHEME}://`,
  },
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
      className={`${serif.variable} ${sans.variable} ${latinSans.variable} ${latinSerif.variable} h-full`}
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
        <Analytics />
        <NextIntlClientProvider>
          <SiteHeader />
          <main className="mx-auto w-full max-w-5xl flex-1 px-5">{children}</main>
          <SiteFooter />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
