export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";
import { getTranslations } from "next-intl/server";

export const metadata = { title: "Admin · Albums" };

export default async function AdminAlbumsPage({
  searchParams,
}: PageProps<"/admin/albums">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const t = await getTranslations("admin.albums");

  const albums = await prisma.album.findMany({
    where: q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { titleLatin: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { title: "asc" },
    include: {
      artist: { select: { name: true } },
      _count: { select: { songs: true } },
    },
  });

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <h1 className="font-serif text-3xl font-bold">{t("heading")}</h1>
        <Link href="/admin/albums/new" className="btn btn-primary">
          {t("addNew")}
        </Link>
      </div>

      <form className="mt-6 max-w-sm">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder={t("searchPlaceholder")}
          className="w-full border border-rule bg-white/60 px-3 py-2 text-sm focus:border-accent focus:outline-none"
        />
      </form>

      <div className="mt-4 max-w-3xl">
        {albums.map((a) => (
          <Link
            key={a.id}
            href={`/admin/albums/${a.id}`}
            className="flex items-baseline justify-between gap-4 border-b border-rule py-2.5 hover:text-accent"
          >
            <span>
              {a.title}{" "}
              <span className="text-xs text-muted">
                {a.titleLatin} · {a.artist.name}
              </span>
            </span>
            <span className="shrink-0 text-xs text-muted">
              {a.year ? `${a.year} · ` : ""}
              {t("songCount", { n: a._count.songs })}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
