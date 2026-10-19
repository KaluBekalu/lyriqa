export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { BackButton } from "@/components/BackButton";
import { GroupDetail } from "@/components/admin/GroupDetail";
import { getTranslations } from "next-intl/server";
import { formatAdminDate } from "@/lib/format";

export async function generateMetadata() {
  const t = await getTranslations("admin.groups");
  return { title: `Admin · ${t("breadcrumbGroup")}` };
}

export default async function AdminGroupPage({
  params,
}: PageProps<"/admin/categories/[groupId]">) {
  const { groupId } = await params;

  const group = await prisma.categoryGroup.findUnique({
    where: { id: groupId },
    include: {
      categories: {
        orderBy: { nameLatin: "asc" },
        include: {
          _count: { select: { songs: true } },
          createdBy: { select: { name: true } },
        },
      },
    },
  });
  if (!group) notFound();

  return (
    <div>
      <div className="mb-5">
        <BackButton fallback="/admin/categories" />
      </div>
      <GroupDetail
        group={{
          id: group.id,
          name: group.name,
          nameLatin: group.nameLatin,
          singleChoice: group.singleChoice,
        }}
        categories={group.categories.map((c) => ({
          id: c.id,
          name: c.name,
          nameLatin: c.nameLatin,
          songCount: c._count.songs,
          createdAt: formatAdminDate(c.createdAt),
          creatorName: c.createdBy?.name ?? null,
        }))}
      />
    </div>
  );
}
