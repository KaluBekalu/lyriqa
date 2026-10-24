export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";
import { SectionHeading } from "@/components/SectionHeading";
import { getTranslations } from "next-intl/server";

export const metadata = { title: "Admin" };

export default async function AdminDashboard() {
  const t = await getTranslations("admin.dashboard");
  const ts = await getTranslations("admin.submissions");

  const [pending, songs, artists, albums, recent] = await Promise.all([
    prisma.submission.count({ where: { status: "PENDING" } }),
    prisma.song.count(),
    prisma.artist.count(),
    prisma.album.count(),
    prisma.submission.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      take: 8,
      include: {
        song: { select: { title: true } },
        album: { select: { title: true } },
      },
    }),
  ]);

  const stat = (n: number, label: string) => (
    <div className="border border-rule p-5">
      <p className="font-serif text-3xl font-bold">{n}</p>
      <p className="mt-1 text-sm text-muted">{label}</p>
    </div>
  );

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold">{t("heading")}</h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-4">
        <Link href="/admin/submissions" className="block">
          <div
            className={`border p-5 ${
              pending > 0 ? "border-accent bg-accent/5" : "border-rule"
            }`}
          >
            <p className="font-serif text-3xl font-bold text-accent">{pending}</p>
            <p className="mt-1 text-sm text-muted">{t("pending")}</p>
          </div>
        </Link>
        {stat(songs, t("songs"))}
        {stat(artists, t("artists"))}
        {stat(albums, t("albums"))}
      </div>

      <section className="mt-12 max-w-3xl">
        <SectionHeading title={t("recentTitle")} sub={t("recentSub")} />
        {recent.length === 0 && (
          <p className="py-8 text-sm text-muted">{t("emptyPending")}</p>
        )}
        {recent.map((s) => {
          const p = s.payload as { title?: string; albumTitle?: string };
          return (
            <Link
              key={s.id}
              href={`/admin/submissions/${s.id}`}
              className="flex items-baseline justify-between gap-4 border-b border-rule py-2.5 hover:text-accent"
            >
              <span>
                <span className="mr-2 border border-rule px-1.5 py-0.5 text-[0.65rem] uppercase text-muted">
                  {s.kind === "NEW_SONG"
                    ? ts("kindNewSong")
                    : s.kind === "NEW_ALBUM"
                      ? ts("kindNewAlbum")
                      : s.kind === "ALBUM_CORRECTION"
                        ? ts("kindAlbumCorrection")
                        : ts("kindCorrection")}
                </span>
                <span className="font-serif">
                  {s.kind === "CORRECTION"
                    ? s.song?.title ?? ts("deleted")
                    : s.kind === "ALBUM_CORRECTION"
                      ? s.album?.title ?? p.title ?? ts("deleted")
                      : s.kind === "NEW_ALBUM"
                        ? p.albumTitle
                        : p.title}
                </span>
              </span>
              <span className="shrink-0 text-xs text-muted">
                {s.contributorName || t("anonymous")} ·{" "}
                {new Intl.DateTimeFormat("en-GB", {
                  day: "numeric",
                  month: "short",
                }).format(s.createdAt)}
              </span>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
