import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { AlbumMatch, SongMatch } from "@/lib/duplicates";

type Props =
  | { kind: "song"; matches: SongMatch[]; compact?: boolean }
  | { kind: "album"; matches: AlbumMatch[]; compact?: boolean };

/** Informational list of possible existing duplicates. Renders nothing when
 *  there are no matches. Never affects the approve/reject flow. */
export async function DuplicateHints(props: Props) {
  if (props.matches.length === 0) return null;
  const t = await getTranslations("admin.duplicates");
  const isSong = props.kind === "song";
  const publicBase = isSong ? "/songs" : "/albums";
  const adminBase = isSong ? "/admin/songs" : "/admin/albums";

  return (
    <div className="mt-3 border border-accent/50 bg-accent/5 px-4 py-3 text-sm">
      <p className="text-xs uppercase tracking-[0.2em] text-muted">
        {isSong ? t("songsTitle") : t("albumsTitle")}
      </p>
      <ul className="mt-2 space-y-1">
        {props.matches.map((m) => (
          <li key={m.id} className="flex flex-wrap items-baseline gap-x-3">
            <span className="tabular-nums text-muted">
              {t("match", { percent: Math.round(m.score * 100) })}
            </span>
            <Link href={`${publicBase}/${m.slug}`} className="text-accent hover:underline">
              {m.title}
            </Link>
            <span className="text-muted">
              {m.artistName}
              {"albumTitle" in m && m.albumTitle ? ` · ${m.albumTitle}` : ""}
              {"songCount" in m ? ` · ${t("songCount", { count: m.songCount })}` : ""}
            </span>
            <Link href={`${adminBase}/${m.id}`} className="ml-auto text-xs hover:underline">
              {t("edit")}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
