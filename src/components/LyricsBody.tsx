import { parseLyrics, numberVerses } from "@/lib/lyrics";
import { sectionDisplay } from "@/lib/sections";
import type { SectionTypeRow } from "@/lib/sections";

export function LyricsBody({ body, types }: { body: string; types: SectionTypeRow[] }) {
  const byType = new Map(types.map((t) => [t.slug, t]));
  const sections = numberVerses(parseLyrics(body, types));
  return (
    <div className="lyrics">
      {sections.map((s, i) => {
        const d = sectionDisplay(s, byType);
        return (
          <div key={i} className={d.classes} style={d.style}>
            {d.label && (
              <p className="section-label" style={d.labelStyle}>
                {d.label}
              </p>
            )}
            {s.lines.map((line, j) => (
              <p key={j}>{line}</p>
            ))}
          </div>
        );
      })}
    </div>
  );
}
