import Link from "next/link";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations("meta");
  return {
    title: t("aboutTitle"),
    description: t("aboutDesc"),
    alternates: { canonical: "/about" },
  };
}

export default async function AboutPage() {
  const t = await getTranslations("aboutPage");
  return (
    <div className="mx-auto max-w-2xl py-14">
      <h1 className="font-serif text-3xl font-bold">{t("heading")}</h1>
      <div className="mt-6 flex flex-col gap-4 leading-8">
        <p>{t("p1")}</p>
        <p>
          {t("p2part1")}{" "}
          <Link href="/contribute" className="text-accent hover:underline">
            {t("contributeLink")}
          </Link>
          {t("p2part2")}
        </p>
        <p className="text-sm text-muted">{t("p3")}</p>
      </div>
    </div>
  );
}
