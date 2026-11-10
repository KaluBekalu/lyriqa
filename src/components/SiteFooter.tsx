import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AppStoreBadges } from "@/components/AppStoreBadges";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  return (
    <footer className="mt-20">
      <div className="band-telet" />
      <div className="bg-ink text-paper">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-5 py-10 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <p className="font-serif text-xl font-bold">{t("brand")}</p>
            <p className="mt-1 text-sm text-paper/60">{t("subtitle")}</p>
            <AppStoreBadges placement="footer" className="mt-5" />
          </div>
          <p className="flex gap-5 text-sm">
            <Link href="/contribute" className="text-gold hover:text-paper">{t("contribute")}</Link>
            <Link href="/about" className="text-gold hover:text-paper">{t("about")}</Link>
            <Link href="/rights" className="text-gold hover:text-paper">{t("rights")}</Link>
            <Link href="/privacy" className="text-gold hover:text-paper">{t("privacy")}</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
