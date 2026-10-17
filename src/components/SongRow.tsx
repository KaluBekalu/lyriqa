import Link from "next/link";
import { useTranslations } from "next-intl";
import { NoLyricsBadge } from "./badges";
import { SongPeek } from "./SongPeek";

export type SongRowData = {
  slug: string;
  title: string;
  titleLatin?: string | null;
  language?: string;
  lyricsVisible?: boolean;
  artist: { slug: string; name: string };
};

/**
 * `primary` controls which script leads the row in bold — matches the
 * active sort alphabet (ሀ–ፐ → Ge'ez first, A–Z → Latin first).
 */
export function SongRow({
  song,
  index,
  showLanguage = false,
  primary = "geez",
}: {
  song: SongRowData;
  index?: number;
  showLanguage?: boolean;
  primary?: "geez" | "latin";
}) {
  const t = useTranslations("languages");
  const latinFirst = primary === "latin" && song.titleLatin;
  const lead = latinFirst ? song.titleLatin! : song.title;
  const sub = latinFirst ? song.title : song.titleLatin;

  return (
    <div className="row-hover group relative -mx-3 flex items-baseline justify-between gap-4 border-b border-rule px-3 py-3">
      <div className="flex min-w-0 items-baseline gap-3">
        {index !== undefined && (
          <span className="w-5 shrink-0 text-right font-serif text-sm text-accent/70">
            {index}
          </span>
        )}
        <div className="min-w-0">
          <SongPeek slug={song.slug}>
            <Link
              href={`/songs/${song.slug}`}
              className="break-words font-serif text-lg font-semibold group-hover:text-accent after:absolute after:inset-0 after:content-['']"
            >
              {lead}
            </Link>
          </SongPeek>
          {sub && (
            <span className="ml-2 break-words text-sm text-muted">{sub}</span>
          )}
          {showLanguage && song.language && (
            <span className="ml-2 border border-ink/40 px-1.5 py-0.5 text-[0.65rem] text-muted">
              {["AM", "TI", "OM"].includes(song.language) ? t(`tag${song.language}` as "tagAM" | "tagTI" | "tagOM") : song.language}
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
        className="relative z-10 shrink-0 text-sm text-muted hover:text-accent"
      >
        {song.artist.name}
      </Link>
    </div>
  );
}
