import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { AppStoreBadges } from "@/components/AppStoreBadges";
import { ANDROID_APP_ENABLED } from "@/lib/app-store";

export async function generateMetadata() {
  const t = await getTranslations("meta");
  return {
    title: ANDROID_APP_ENABLED ? t("appTitleAll") : t("appTitle"),
    description: ANDROID_APP_ENABLED ? t("appDescAll") : t("appDesc"),
    alternates: { canonical: "/app" },
  };
}

const SHOTS = ["reader-light", "search", "library", "reader-dark"] as const;

export default async function AppPage() {
  const t = await getTranslations("app");
  const features = ["offline", "favorites", "typefaces", "search", "free"] as const;
  return (
    <div className="py-14">
      <section className="mx-auto max-w-2xl text-center">
        <p className="font-serif text-accent" aria-hidden>
          ፨ ፨ ፨
        </p>
        <h1 className="mt-4 font-serif text-4xl font-bold leading-tight sm:text-5xl">
          {ANDROID_APP_ENABLED ? t("headingAll") : t("headingIos")}
        </h1>
        <p className="mx-auto mt-4 max-w-xl font-serif text-lg text-muted">{t("lead")}</p>
        <AppStoreBadges placement="app_page" scale={1.4} className="mt-8 justify-center" />
      </section>

      <div className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
        {SHOTS.map((s, i) => (
          <Image
            key={s}
            src={`/app-store/${s}.webp`}
            alt={t(`shot_${s}` as const)}
            width={640}
            height={1391}
            sizes="(min-width: 640px) 220px, 45vw"
            priority={i < 2}
            className="h-auto w-full"
          />
        ))}
      </div>

      <section className="mx-auto mt-14 max-w-2xl">
        <ul className="flex flex-col gap-4 leading-7">
          {features.map((f) => (
            <li key={f} className="flex gap-3">
              <span aria-hidden className="font-serif text-accent">
                ፨
              </span>
              <span>
                <span className="font-semibold">{t(`feat_${f}_title`)}</span>{" "}
                <span className="text-muted">{t(`feat_${f}_body`)}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-10 border-t border-rule pt-6 text-sm text-muted">{t("noApp")}</p>
      </section>
    </div>
  );
}
