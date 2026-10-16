import Link from "next/link";
import { languageLabel } from "@/lib/format";
import { NoLyricsBadge } from "./badges";

export type SongRowData = {
  slug: string;
  title: string;
  titleLatin?: string | null;
  language?: string;
  lyricsVisible?: boolean;
  artist: { slug: string; name: string };
};

export function SongRow({
  song,
  index,
  showLanguage = false,
}: {
  song: SongRowData;
  index?: number;
  showLanguage?: boolean;
}) {
  return (
    <div className="group flex items-baseline justify-between gap-4 border-b border-rule py-3">
      <div className="flex min-w-0 items-baseline gap-3">
        {index !== undefined && (
          <span className="w-5 shrink-0 text-right font-serif text-sm text-accent/70">
            {index}
          </span>
        )}
        <div className="min-w-0">
          <Link
            href={`/songs/${song.slug}`}
            className="font-serif text-lg font-medium hover:text-accent"
          >
            {song.title}
          </Link>
          {song.titleLatin && (
            <span className="ml-2 truncate text-xs text-muted">
              {song.titleLatin}
            </span>
          )}
          {showLanguage && song.language && song.language !== "AM" && (
            <span className="ml-2 border border-ink/40 px-1.5 py-0.5 text-[0.65rem] text-muted">
              {languageLabel(song.language)}
            </span>
          )}
          {song.lyricsVisible === false && (
            <span className="ml-2 inline-block align-middle">
              <NoLyricsBadge />
            </span>
          )}
        </div>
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
