import type { Metadata } from "next";
import Script from "next/script";
import { Noto_Serif_Ethiopic, Noto_Sans_Ethiopic } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";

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
  title: {
    default: "Lyriqa — የመዝሙር ግጥሞች",
    template: "%s · Lyriqa",
  },
  description:
    "የመዝሙር ግጥሞች ቤተ መዝገብ — a community library of mezmur lyrics in Amharic, Tigrinya, and Afaan Oromoo.",
};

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
        <NextIntlClientProvider>
          <SiteHeader />
          <main className="mx-auto w-full max-w-5xl flex-1 px-5">{children}</main>
          <SiteFooter />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
