import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AppStoreBadges } from "@/components/AppStoreBadges";
import { SectionHeading } from "@/components/SectionHeading";

/** Home page strip pointing at the native app: one framed screenshot, a few
 *  lines, the store badge(s). */
export async function AppPromo() {
  const t = await getTranslations("app");
  return (
    <section className="mb-14">
      <SectionHeading title={t("homeTitle")} sub={t("homeSub")} />
      <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
        <Link href="/app" className="mx-auto w-40 shrink-0 sm:mx-0 sm:w-44" aria-hidden tabIndex={-1}>
          <Image
            src="/app-store/reader-light.webp"
            alt=""
            width={640}
            height={1391}
            sizes="176px"
            className="h-auto w-full"
          />
        </Link>
        <div className="max-w-md">
          <p className="font-serif text-2xl font-bold leading-snug">{t("homeLead")}</p>
          <p className="mt-3 leading-7 text-muted">{t("homeBody")}</p>
          <AppStoreBadges placement="home" scale={1.15} className="mt-5" />
          <Link href="/app" className="mt-3 inline-block text-sm text-accent hover:underline">
            {t("homeMore")}
          </Link>
        </div>
      </div>
    </section>
  );
}
