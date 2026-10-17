import Link from "next/link";
import { getTranslations } from "next-intl/server";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <div className="py-32 text-center">
      <p className="font-serif text-6xl text-accent/60">፬፻፬</p>
      <h1 className="mt-4 font-serif text-2xl font-bold">{t("heading")}</h1>
      <p className="mt-2 text-sm text-muted">
        {t("body")}
      </p>
      <div className="mt-8 flex justify-center gap-4 text-sm">
        <Link href="/" className="text-accent hover:underline">
          {t("homeLink")}
        </Link>
        <Link href="/search" className="text-accent hover:underline">
          {t("searchLink")}
        </Link>
      </div>
    </div>
  );
}
