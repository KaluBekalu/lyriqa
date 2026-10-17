import type { Metadata } from "next";
import { Noto_Serif_Ethiopic, Noto_Sans_Ethiopic } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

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
    "የመዝሙር ግጥሞች ቤተ መዛግብት — a community library of mezmur lyrics in Amharic, Tigrinya, and Afaan Oromoo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="am"
      className={`${serif.variable} ${sans.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        {/* apply the saved reader-font before first paint to avoid a flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var f=localStorage.getItem("lyriqa:font");if(f&&f!=="menbere")document.documentElement.dataset.font=f;}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <SiteHeader />
        <main className="mx-auto w-full max-w-5xl flex-1 px-5">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
