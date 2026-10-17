import { prisma } from "@/lib/db";
import { getSectionTypes } from "@/lib/sections";
import { ContributeForm } from "@/components/ContributeForm";
import { BackButton } from "@/components/BackButton";

export const metadata = { title: "አበርክት" };

export default async function ContributePage({
  searchParams,
}: PageProps<"/contribute">) {
  const sp = await searchParams;
  const songSlug = typeof sp.song === "string" ? sp.song : "";
  const prefillTitle = typeof sp.title === "string" ? sp.title : "";

  const [song, sectionTypes] = await Promise.all([
    songSlug
      ? prisma.song.findUnique({
          where: { slug: songSlug },
          include: { artist: true, album: true },
        })
      : null,
    getSectionTypes(),
  ]);

  return (
    <div className="py-10">
      <div className="mb-5">
        <BackButton fallback="/" />
      </div>
      <h1 className="font-serif text-3xl font-bold">
        {song ? "እርማት ጠቁም" : "መዝሙር አበርክት"}
      </h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        {song ? (
          <>
            ለ<span className="font-serif text-ink">“{song.title}”</span> እርማት
            እየጠቆሙ ነው። ለውጦችዎ በአስተዳዳሪ ከተገመገሙ በኋላ ይታተማሉ።
          </>
        ) : (
          <>
            የሚያውቁትን መዝሙር ያካፍሉ። የላኩት ሁሉ በአስተዳዳሪ ተገምግሞ ከጸደቀ በኋላ
            ለሁሉም ይታያል። መለያ መክፈት አያስፈልግም።
          </>
        )}
      </p>

      <div className="mt-8">
        <ContributeForm
          key={song?.slug ?? "new"}
          types={sectionTypes.map(({ slug, name, nameLatin }) => ({
            slug,
            name,
            nameLatin,
          }))}
          prefill={
            song
              ? {
                  songSlug: song.slug,
                  title: song.title,
                  artistName: song.artist.name,
                  albumTitle: song.album?.title ?? "",
                  language: song.language,
                  // never leak unpublished lyric bodies through the
                  // correction form — prefill only what's publicly visible
                  body: song.lyricsVisible ? song.body : "",
                  youtubeUrl: song.youtubeUrl ?? "",
                }
              : { title: prefillTitle }
          }
        />
      </div>
    </div>
  );
}
