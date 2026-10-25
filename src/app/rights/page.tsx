import Link from "next/link";
import { getTranslations } from "next-intl/server";

const CONTACT = "support@tibeblabs.com";
const UPDATED = "2026-10-25";

export async function generateMetadata() {
  const t = await getTranslations("meta");
  return {
    title: t("rightsTitle"),
    description: t("rightsDesc"),
    alternates: { canonical: "/rights" },
  };
}

export default async function RightsPage() {
  const t = await getTranslations("rightsPage");
  const requestItems = ["work", "location", "ownership", "contact", "goodFaith"] as const;
  return (
    <div className="mx-auto max-w-2xl py-14">
      <h1 className="font-serif text-3xl font-bold">{t("heading")}</h1>
      <p className="mt-2 text-sm text-muted">{t("updated", { date: UPDATED })}</p>

      <div className="mt-6 flex flex-col gap-6 leading-8">
        <p>{t("intro")}</p>

        <section>
          <h2 className="font-serif text-xl font-bold">{t("ownershipTitle")}</h2>
          <p className="mt-2">{t("ownershipBody")}</p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-bold">{t("sourcesTitle")}</h2>
          <p className="mt-2">
            {t("sourcesBody")}{" "}
            <a
              href="https://wikimezmur.org"
              target="_blank"
              rel="noreferrer"
              className="text-accent hover:underline"
            >
              WikiMezmur
            </a>
            {t("sourcesBodyEnd")}
          </p>
        </section>

        <section className="border-[1.5px] border-ink bg-paper-deep/50 p-6">
          <h2 className="font-serif text-xl font-bold">{t("removalTitle")}</h2>
          <p className="mt-2 text-sm leading-7">
            {t("removalBody")}{" "}
            <a href={`mailto:${CONTACT}`} className="text-accent hover:underline">
              {CONTACT}
            </a>
          </p>
          <p className="mt-3 text-sm leading-7">{t("removalInclude")}</p>
          <ol className="mt-2 list-decimal pl-5 text-sm leading-7">
            {requestItems.map((key) => (
              <li key={key}>{t(`removalItem_${key}`)}</li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-muted">{t("removalTimeline")}</p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-bold">{t("permissionTitle")}</h2>
          <p className="mt-2">{t("permissionBody")}</p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-bold">{t("contributorsTitle")}</h2>
          <p className="mt-2">{t("contributorsBody")}</p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-bold">{t("trademarkTitle")}</h2>
          <p className="mt-2">{t("trademarkBody")}</p>
        </section>

        <p className="text-sm text-muted">
          {t("privacyNote")}{" "}
          <Link href="/privacy" className="text-accent hover:underline">
            {t("privacyLink")}
          </Link>
          {" · "}
          <Link href="/about" className="text-accent hover:underline">
            {t("aboutLink")}
          </Link>
        </p>
      </div>
    </div>
  );
}
