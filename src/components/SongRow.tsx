import Link from "next/link";
import { languageLabel } from "@/lib/format";

export type SongRowData = {
  slug: string;
  title: string;
  titleLatin?: string | null;
  language?: string;
  artist: { slug: string; name: string };
};

export function SongRow({
  song,
  showLanguage = false,
}: {
  song: SongRowData;
  showLanguage?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-rule py-2.5">
      <div className="min-w-0">
        <Link
          href={`/songs/${song.slug}`}
          className="font-serif text-base hover:text-accent"
        >
          {song.title}
        </Link>
        {song.titleLatin && (
          <span className="ml-2 truncate text-xs text-muted">
            {song.titleLatin}
          </span>
        )}
        {showLanguage && song.language && song.language !== "AM" && (
          <span className="ml-2 border border-rule px-1.5 py-0.5 text-[0.65rem] text-muted">
            {languageLabel(song.language)}
          </span>
        )}
      </div>
      <Link
        href={`/artists/${song.artist.slug}`}
        className="shrink-0 text-sm text-muted hover:text-accent"
      >
        {song.artist.name}
      </Link>
    </div>
  );
}
