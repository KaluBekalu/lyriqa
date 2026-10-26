export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { AlbumForm } from "@/components/admin/AlbumForm";
import { TracklistPanel } from "@/components/admin/TracklistPanel";
import { BackButton } from "@/components/BackButton";
import { getTranslations } from "next-intl/server";
import { getLanguages } from "@/lib/languages";

export default async function AdminAlbumEditPage({
  params,
  searchParams,
}: PageProps<"/admin/albums/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const t = await getTranslations("admin.albums");

  const [artists, langRows] = await Promise.all([
    prisma.artist.findMany({
      orderBy: { nameLatin: "asc" },
      select: { id: true, slug: true, name: true, nameLatin: true, type: true },
    }),
    getLanguages(),
  ]);
  const languages = langRows.map((l) => ({ value: l.id, label: `${l.name} · ${l.nameLatin}`, ethiopic: l.ethiopic }));

  if (id === "new") {
    return (
      <div>
        <div className="mb-5"><BackButton fallback="/admin/albums" /></div>
        <h1 className="mb-8 font-serif text-3xl font-bold">{t("newTitle")}</h1>
        <StepBar t={t} step={1} />
        <AlbumForm album={{}} artists={artists} languages={languages} />
      </div>
    );
  }

  const album = await prisma.album.findUnique({
    where: { id },
    include: {
      songs: {
        orderBy: [{ trackNo: "asc" }, { title: "asc" }],
        select: { id: true, title: true, trackNo: true, languageId: true },
      },
    },
  });
  if (!album) notFound();

  const [mergeTargets, candidates] = await Promise.all([
    prisma.album.findMany({
      where: { artistId: album.artistId, id: { not: album.id } },
      orderBy: { title: "asc" },
      select: { id: true, title: true },
    }),
    prisma.song.findMany({
      where: {
        artistId: album.artistId,
        OR: [{ albumId: null }, { albumId: { not: album.id } }],
      },
      orderBy: { title: "asc" },
      select: { id: true, title: true },
    }),
  ]);

  const langParam = typeof sp.lang === "string" ? sp.lang : "";
  const languageId = album.songs[0]?.languageId ?? (langRows.some((l) => l.id === langParam) ? langParam : null);
  // just created: lead with the songs, the album details are done
  const fresh = album.songs.length === 0;

  return (
    <div>
      <div className="mb-5"><BackButton fallback="/admin/albums" /></div>
      <h1 className="mb-8 font-serif text-3xl font-bold">{t("editTitle", { title: album.title })}</h1>
      {fresh && <StepBar t={t} step={2} />}
      <div className="flex flex-col gap-10">
        {fresh && (
          <TracklistPanel albumId={album.id} languageId={languageId} songs={album.songs} candidates={candidates} />
        )}
        <AlbumForm
          album={album}
          artists={artists}
          languages={languages}
          languageId={languageId}
          mergeTargets={mergeTargets}
        />
        {!fresh && (
          <TracklistPanel albumId={album.id} languageId={languageId} songs={album.songs} candidates={candidates} />
        )}
      </div>
    </div>
  );
}

function StepBar({ t, step }: { t: Awaited<ReturnType<typeof getTranslations<"admin.albums">>>; step: 1 | 2 }) {
  return (
    <ol className="mb-8 flex items-center gap-3 text-sm">
      {[t("step1"), t("step2")].map((label, i) => (
        <li key={label} className="flex items-center gap-3">
          {i > 0 && <span aria-hidden className="h-px w-8 bg-ink/40" />}
          <span className={`flex items-center gap-2 ${step === i + 1 ? "font-medium" : "text-muted"}`}>
            <span
              className={`flex h-7 w-7 items-center justify-center border-[1.5px] border-ink font-serif ${
                step === i + 1 ? "bg-ink text-paper" : "bg-paper"
              }`}
            >
              {i + 1 < step ? "✓" : i + 1}
            </span>
            {label}
          </span>
        </li>
      ))}
    </ol>
  );
}
