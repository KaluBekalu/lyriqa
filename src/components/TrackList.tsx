import Link from "next/link";
import { useTranslations } from "next-intl";
import { formatDuration } from "@/lib/format";
import { NoLyricsBadge } from "./badges";
import { SongPeek } from "./SongPeek";

export type Track = {
  slug: string;
  title: string;
  titleLatin?: string | null;
  trackNo?: number | null;
  durationSec?: number | null;
  youtubeUrl?: string | null;
  lyricsVisible?: boolean;
};

/**
 * Numbered tracklist for album and artist pages. Rows sit flush with the
 * page gutter on phones and gain a hover bleed from `sm` up, so nothing
 * runs past the edge of a narrow screen.
 */
export function TrackList({
  tracks,
  numbered = true,
  ruled = false,
}: {
  tracks: Track[];
  numbered?: boolean;
  /** Heavy top rule, for lists that don't sit under a SectionHeading. */
  ruled?: boolean;
}) {
  const t = useTranslations("trackList");
  return (
    <ol className={ruled ? "border-t-[1.5px] border-ink" : undefined}>
      {tracks.map((track, i) => (
        <li
          key={track.slug}
          className="row-hover group relative flex items-baseline gap-3 border-b border-rule py-3 sm:-mx-3 sm:gap-4 sm:px-3"
        >
          <span className="w-6 shrink-0 text-right font-serif text-sm tabular-nums text-accent/70">
            {numbered ? (track.trackNo ?? i + 1) : "·"}
          </span>
          <div className="min-w-0 flex-1">
            <SongPeek slug={track.slug} className="w-fit">
              <Link
                href={`/songs/${track.slug}`}
                className="break-words font-serif text-[1.05rem] group-hover:text-accent after:absolute after:inset-0 after:content-['']"
              >
                {track.title}
              </Link>
            </SongPeek>
            {track.titleLatin && track.titleLatin !== track.title && (
              <span className="block break-words text-sm text-muted sm:ml-2 sm:inline">
                {track.titleLatin}
              </span>
            )}
          </div>
          <span className="flex shrink-0 items-baseline gap-2.5 text-xs text-muted">
            {track.lyricsVisible === false && <NoLyricsBadge />}
            {track.youtubeUrl && (
              <span className="text-accent" title={t("hasVideo")}>
                <span aria-hidden>♪</span>
                <span className="sr-only">{t("hasVideo")}</span>
              </span>
            )}
            {track.durationSec ? (
              <span className="w-9 text-right tabular-nums">{formatDuration(track.durationSec)}</span>
            ) : null}
          </span>
        </li>
      ))}
    </ol>
  );
}
