import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AppStoreBadges } from "@/components/AppStoreBadges";
import { ANDROID_APP_ENABLED } from "@/lib/app-store";

/** Compact home page strip pointing at the native app: a cropped phone
 *  thumbnail, two lines, the store badge(s). Sits between the hero and the
 *  catalogue grid, so it is sized like a notice, not a landing page. */
export async function AppPromo() {
  const t = await getTranslations("app");
  return (
    <section className="mb-14 flex items-center gap-5 border-y-[1.5px] border-ink/20 py-5 sm:gap-7">
      <div className="h-28 w-16 shrink-0 overflow-hidden rounded-t-xl border border-ink/15 sm:h-32 sm:w-[4.5rem]">
        <Image
          src="/app-store/reader-light-thumb.webp"
          alt=""
          width={400}
          height={808}
          sizes="72px"
          className="h-auto w-full"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs uppercase tracking-[0.2em] text-muted">
          {ANDROID_APP_ENABLED ? t("homeSubAll") : t("homeSub")}
        </p>
        <p className="mt-1 font-serif text-lg font-bold leading-snug sm:text-xl">{t("homeLead")}</p>
        <p className="mt-1 text-sm leading-6 text-muted">{t("homeBody")}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <AppStoreBadges placement="home" />
          <Link href="/app" className="text-sm text-accent hover:underline">
            {t("homeMore")}
          </Link>
        </div>
      </div>
    </section>
  );
}
