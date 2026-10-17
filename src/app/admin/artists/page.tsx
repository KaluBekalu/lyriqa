export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";
import { getTranslations } from "next-intl/server";

export const metadata = { title: "Admin · Artists" };

export default async function AdminArtistsPage() {
  const t = await getTranslations("admin.artists");

  const artists = await prisma.artist.findMany({
    orderBy: { nameLatin: "asc" },
    include: { _count: { select: { songs: true } } },
  });

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <h1 className="font-serif text-3xl font-bold">{t("heading")}</h1>
        <Link
          href="/admin/artists/new"
          className="btn btn-primary"
        >
          {t("addNew")}
        </Link>
      </div>
      <div className="mt-6 max-w-3xl">
        {artists.map((a) => (
          <Link
            key={a.id}
            href={`/admin/artists/${a.id}`}
            className="flex items-baseline justify-between gap-4 border-b border-rule py-2.5 hover:text-accent"
          >
            <span>
              {a.name} <span className="text-xs text-muted">{a.nameLatin}</span>
            </span>
            <span className="shrink-0 text-xs text-muted">
              {a.type === "CHOIR" ? t("typeChoir") : t("typeSinger")} · {t("songCount", { n: a._count.songs })}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
