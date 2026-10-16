import { parseLyrics } from "@/lib/lyrics";
import { useTranslations } from "next-intl";

export function LyricsBody({ body }: { body: string }) {
  const t = useTranslations("song");
  const stanzas = parseLyrics(body);
  return (
    <div className="lyrics">
      {stanzas.map((stanza, i) => (
        <div
          key={i}
          className={`stanza ${stanza.kind === "chorus" ? "chorus" : ""}`}
        >
          {stanza.kind === "chorus" && (
            <p className="chorus-label">{t("chorus")}</p>
          )}
          {stanza.lines.map((line, j) => (
            <p key={j}>{line}</p>
          ))}
        </div>
      ))}
    </div>
  );
}
