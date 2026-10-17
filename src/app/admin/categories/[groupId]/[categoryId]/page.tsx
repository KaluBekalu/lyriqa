export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { normalizeForSearch } from "@/lib/translit";
import { BackButton } from "@/components/BackButton";
import { CategoryDetail } from "@/components/admin/CategoryDetail";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations("admin.categories");
  return { title: `Admin · ${t("heading")}` };
}

export default async function AdminCategoryDetailPage({
  params,
  searchParams,
}: PageProps<"/admin/categories/[groupId]/[categoryId]">) {
  const { groupId, categoryId } = await params;
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    include: {
      group: true,
      songs: {
        include: {
          song: { include: { artist: { select: { name: true } } } },
        },
      },
    },
  });
  if (!category || category.groupId !== groupId) notFound();

  // Search candidates: match title/searchText, not already in this category.
  // For single-choice groups, also load each hit's current category within
  // the group so the UI can show the "will move" hint.
  const normalized = normalizeForSearch(q);
  const results = q
    ? await prisma.song.findMany({
        where: {
          OR: [
            { title: { contains: q } },
            { titleLatin: { contains: normalized, mode: "insensitive" } },
            { searchText: { contains: normalized } },
          ],
          categories: { none: { categoryId } },
        },
        take: 20,
        orderBy: { title: "asc" },
        include: {
          artist: { select: { name: true } },
          categories: {
            where: { category: { groupId: category.groupId } },
            include: { category: { select: { name: true } } },
          },
        },
      })
    : [];

  return (
    <div>
      <div className="mb-5">
        <BackButton fallback={`/admin/categories/${groupId}`} />
      </div>
      <CategoryDetail
        category={{
          id: category.id,
          name: category.name,
          nameLatin: category.nameLatin,
          groupId: category.groupId,
          groupName: category.group.name,
          singleChoice: category.group.singleChoice,
        }}
        members={category.songs.map((sc) => ({
          id: sc.song.id,
          title: sc.song.title,
          artistName: sc.song.artist.name,
        }))}
        query={q}
        results={results.map((s) => ({
          id: s.id,
          title: s.title,
          artistName: s.artist.name,
          currentInGroup: s.categories[0]?.category.name ?? null,
        }))}
      />
    </div>
  );
}
