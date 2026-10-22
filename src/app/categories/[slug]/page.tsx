import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import { SongRow } from "@/components/SongRow";
import { BackButton } from "@/components/BackButton";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: PageProps<"/categories/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({
    where: { slug },
    include: { group: { select: { name: true } }, _count: { select: { songs: true } } },
  });
  if (!category) return {};
  const tMeta = await getTranslations("meta");
  const title = category.nameLatin && category.nameLatin !== category.name
    ? `${category.name} (${category.nameLatin})`
    : category.name;
  const description = tMeta("categoryDesc", {
    name: category.name,
    group: category.group.name,
    count: category._count.songs,
  });
  const url = `/categories/${category.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title, description },
  };
}

export default async function CategoryPage({
  params,
}: PageProps<"/categories/[slug]">) {
  const { slug } = await params;
  const t = await getTranslations("categoryPage");
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      songs: {
        include: {
          song: { include: { artist: { select: { slug: true, name: true } }, language: { select: { code: true, name: true } } } },
        },
      },
      group: { select: { name: true } },
    },
  });
  if (!category) notFound();

  const songs = category.songs.map((sc) => sc.song);

  return (
    <div className="py-10">
      <div className="mb-5">
        <BackButton fallback="/categories" />
      </div>
      <p className="text-xs uppercase tracking-[0.2em] text-muted">
        {category.group.name} · {category.nameLatin}
      </p>
      <h1 className="mt-1 font-serif text-3xl font-bold">{category.name}</h1>
      <div className="mt-8 max-w-3xl">
        {songs.map((s) => (
          <SongRow key={s.slug} song={s} showLanguage />
        ))}
        {songs.length === 0 && (
          <p className="py-10 text-muted">{t("empty")}</p>
        )}
      </div>
    </div>
  );
}
