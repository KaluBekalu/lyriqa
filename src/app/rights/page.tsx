import Link from "next/link";
import { getTranslations } from "next-intl/server";

const CONTACT = "kalubekalu1@gmail.com";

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
  return (
    <div className="mx-auto max-w-2xl py-14">
      <h1 className="font-serif text-3xl font-bold">{t("heading")}</h1>

      <div className="mt-6 flex flex-col gap-4 leading-8">
        <p>{t("p1")}</p>

        <div className="border-[1.5px] border-ink bg-paper-deep/50 p-6">
          <h2 className="font-serif text-xl font-bold">{t("ownerTitle")}</h2>
          <p className="mt-2 text-sm leading-7">
            {t("ownerBody")}{" "}
            <a href={`mailto:${CONTACT}`} className="text-accent hover:underline">
              {CONTACT}
            </a>
          </p>
          <p className="mt-2 text-sm text-muted">
            {t("ownerNote")}
          </p>
        </div>

        <p className="text-sm text-muted">
          {t("englishNote")}{" "}
          <a href={`mailto:${CONTACT}`} className="text-accent hover:underline">
            {CONTACT}
          </a>
        </p>

        <p className="text-sm">
          {t("wikiCredit")}{" "}
          <a
            href="https://wikimezmur.org"
            target="_blank"
            rel="noreferrer"
            className="text-accent hover:underline"
          >
            {t("wikiLink")}
          </a>{" "}
          {t("wikiCreditEnd")}{" "}
          <Link href="/about" className="text-accent hover:underline">
            {t("aboutLink")}
          </Link>
        </p>
      </div>
    </div>
  );
}
