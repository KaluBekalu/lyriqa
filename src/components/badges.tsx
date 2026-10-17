// Shared result-type markers and status badges.
import { useTranslations } from "next-intl";

export function TypeBadge({ kind }: { kind: "song" | "artist" | "album" }) {
  const t = useTranslations("badges");
  const cls = {
    song: "border-accent text-accent",
    artist: "border-green text-green",
    album: "border-gold text-gold",
  }[kind];
  return (
    <span
      className={`w-12 shrink-0 border px-1 py-0.5 text-center text-[0.6rem] leading-none ${cls}`}
    >
      {t(kind)}
    </span>
  );
}

/** Song exists in the archive but its lyric body is not yet published. */
export function NoLyricsBadge() {
  const t = useTranslations("badges");
  return (
    <span
      className="shrink-0 border border-ink/25 px-1 py-0.5 text-[0.6rem] leading-none text-muted"
      title={t("noLyricsTitle")}
    >
      {t("noLyrics")}
    </span>
  );
}
