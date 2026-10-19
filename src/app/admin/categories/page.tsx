export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { GroupCards } from "@/components/admin/GroupCards";
import { getTranslations } from "next-intl/server";
import { formatAdminDate } from "@/lib/format";

export async function generateMetadata() {
  const t = await getTranslations("admin.groups");
  return { title: `Admin · ${t("heading")}` };
}

export default async function AdminCategoriesPage() {
  const t = await getTranslations("admin.groups");
  const groups = await prisma.categoryGroup.findMany({
    orderBy: { nameLatin: "asc" },
    include: {
      _count: { select: { categories: true } },
      createdBy: { select: { name: true } },
    },
  });

  // distinct songs per group (a song in two categories counts once)
  const songCounts = await Promise.all(
    groups.map((g) =>
      prisma.song.count({
        where: { categories: { some: { category: { groupId: g.id } } } },
      })
    )
  );

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold">{t("heading")}</h1>
      <p className="mt-1 text-sm text-muted">
        {t("subtitle")}
      </p>
      <div className="mt-8">
        <GroupCards
          groups={groups.map((g, i) => ({
            id: g.id,
            name: g.name,
            nameLatin: g.nameLatin,
            singleChoice: g.singleChoice,
            categoryCount: g._count.categories,
            songCount: songCounts[i],
            createdAt: formatAdminDate(g.createdAt),
            creatorName: g.createdBy?.name ?? null,
          }))}
        />
      </div>
    </div>
  );
}
