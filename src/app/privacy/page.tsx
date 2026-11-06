import Link from "next/link";
import { getTranslations } from "next-intl/server";

const CONTACT = "support@tibeblabs.com";
const UPDATED = "2026-11-04";

export async function generateMetadata() {
  const t = await getTranslations("meta");
  return {
    title: t("privacyTitle"),
    description: t("privacyDesc"),
    alternates: { canonical: "/privacy" },
  };
}

export default async function PrivacyPage() {
  const t = await getTranslations("privacyPage");
  const sections = ["collect", "analytics", "device", "server", "contribute", "thirdParty", "children", "changes"] as const;
  return (
    <div className="mx-auto max-w-2xl py-14">
      <h1 className="font-serif text-3xl font-bold">{t("heading")}</h1>
      <p className="mt-2 text-sm text-muted">{t("updated", { date: UPDATED })}</p>

      <div className="mt-6 flex flex-col gap-6 leading-8">
        <p>{t("intro")}</p>

        {sections.map((key) => (
          <section key={key}>
            <h2 className="font-serif text-xl font-bold">{t(`${key}Title`)}</h2>
            <p className="mt-2">{t(`${key}Body`)}</p>
          </section>
        ))}

        <section className="border-[1.5px] border-ink bg-paper-deep/50 p-6">
          <h2 className="font-serif text-xl font-bold">{t("contactTitle")}</h2>
          <p className="mt-2 text-sm leading-7">
            {t("contactBody")}{" "}
            <a href={`mailto:${CONTACT}`} className="text-accent hover:underline">
              {CONTACT}
            </a>
          </p>
        </section>

        <p className="text-sm text-muted">
          {t("rightsNote")}{" "}
          <Link href="/rights" className="text-accent hover:underline">
            {t("rightsLink")}
          </Link>
        </p>
      </div>
    </div>
  );
}
