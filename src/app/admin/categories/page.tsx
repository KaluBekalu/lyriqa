export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { getTranslations } from "next-intl/server";

export const metadata = { title: "Admin · Categories" };

export default async function AdminCategoriesPage() {
  const t = await getTranslations("admin.categories");

  const categories = await prisma.category.findMany({
    orderBy: { nameLatin: "asc" },
    include: { _count: { select: { songs: true } } },
  });

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold">{t("heading")}</h1>
      <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
      <div className="mt-8">
        <CategoryManager
          categories={categories.map((c) => ({
            id: c.id,
            name: c.name,
            nameLatin: c.nameLatin,
            songCount: c._count.songs,
          }))}
        />
      </div>
    </div>
  );
}
