export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";

export const metadata = { title: "ምድቦች" };

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { songs: true } } },
    orderBy: { songs: { _count: "desc" } },
  });

  return (
    <div className="py-10">
      <h1 className="font-serif text-3xl font-bold">ምድቦች</h1>
      <p className="mt-1 text-sm text-muted">መዝሙሮችን በጭብጥ ያስሱ</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((c) => (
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
            <p className="mt-3 text-sm text-muted">{c._count.songs} መዝሙሮች</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
