export const dynamic = "force-dynamic";

import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";

export async function generateMetadata() {
  const t = await getTranslations("meta");
  return {
    title: t("categoriesTitle"),
    description: t("categoriesDesc"),
    alternates: { canonical: "/categories" },
  };
}

export default async function CategoriesPage() {
  const t = await getTranslations("categoriesPage");
  const groups = await prisma.categoryGroup.findMany({
    orderBy: { nameLatin: "asc" },
    include: {
      categories: {
        orderBy: { songs: { _count: "desc" } },
        include: { _count: { select: { songs: true } } },
      },
    },
  });
  const visible = groups.filter((g) => g.categories.length > 0);

  return (
    <div className="py-10">
      <h1 className="font-serif text-3xl font-bold">{t("heading")}</h1>
      <p className="mt-1 text-sm text-muted">{t("subtitleGrouped")}</p>
      {visible.map((g) => (
        <section key={g.id} className="mt-10">
          <h2 className="font-serif text-xl font-bold">{g.name}</h2>
          <p className="text-xs uppercase tracking-[0.15em] text-muted">{g.nameLatin}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {g.categories.map((c) => (
              <Link
                key={c.slug}
                href={`/categories/${c.slug}`}
                className="group border-[1.5px] border-ink bg-paper p-5 transition-transform hover:-translate-y-0.5"
                style={{ boxShadow: "3px 3px 0 var(--ink)" }}
              >
                <p className="font-serif text-2xl font-bold group-hover:text-accent">
                  {c.name}
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.15em] text-muted">
                  {c.nameLatin}
                </p>
                <p className="mt-3 text-sm text-muted">{t("songCount", { count: c._count.songs })}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
