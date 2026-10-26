import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import { LanguageManager } from "@/components/admin/LanguageManager";

export async function generateMetadata() {
  const t = await getTranslations("admin.languages");
  return { title: t("pageTitle") };
}

export default async function AdminLanguagesPage() {
  const t = await getTranslations("admin.languages");

  const languages = await prisma.language.findMany({
    orderBy: { nameLatin: "asc" },
    include: { _count: { select: { songs: true } } },
  });

  const rows = languages.map((l) => ({
    id: l.id,
    code: l.code,
    name: l.name,
    nameLatin: l.nameLatin,
    approved: l.approved,
    builtin: l.builtin,
    ethiopic: l.ethiopic,
    songCount: l._count.songs,
  }));

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold">{t("heading")}</h1>
      <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
      <div className="mt-8">
        <LanguageManager languages={rows} />
      </div>
    </div>
  );
}
