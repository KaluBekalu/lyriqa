import { cache } from "react";
import type { Section } from "@/lib/lyrics";

// TODO(Task 1): replace with prisma.sectionType.findMany once the SectionType
// table lands — this static list mirrors prisma/seed-data SECTION_TYPES.
export type SectionTypeRow = {
  slug: string;
  name: string;
  nameLatin: string;
  labelShown: boolean;
  highlight: boolean;
  italic: boolean;
  bold: boolean;
  underline: boolean;
  color: string | null;
  indent: number;
  builtin: boolean;
};

const d = {
  labelShown: true,
  highlight: false,
  italic: false,
  bold: false,
  underline: false,
  color: null as string | null,
  indent: 0,
  builtin: false,
};

export const STATIC_SECTION_TYPES: SectionTypeRow[] = [
  { ...d, slug: "intro", name: "መግቢያ", nameLatin: "Intro" },
  { ...d, slug: "verse", name: "ቁጥር", nameLatin: "Verse", labelShown: false, builtin: true },
  { ...d, slug: "pre-chorus", name: "ቅድመ አዝማች", nameLatin: "Pre-Chorus" },
  { ...d, slug: "chorus", name: "አዝማች", nameLatin: "Chorus", highlight: true, italic: true, color: "accent", builtin: true },
  { ...d, slug: "post-chorus", name: "ድኅረ አዝማች", nameLatin: "Post-Chorus" },
  { ...d, slug: "refrain", name: "ምላሽ", nameLatin: "Refrain" },
  { ...d, slug: "bridge", name: "ድልድይ", nameLatin: "Bridge" },
  { ...d, slug: "instrumental", name: "የሙዚቃ ክፍል", nameLatin: "Instrumental" },
  { ...d, slug: "interlude", name: "መሸጋገሪያ", nameLatin: "Interlude" },
  { ...d, slug: "solo", name: "ሶሎ", nameLatin: "Solo" },
  { ...d, slug: "vamp", name: "ቫምፕ", nameLatin: "Vamp" },
  { ...d, slug: "tag", name: "መደምደሚያ", nameLatin: "Tag" },
  { ...d, slug: "outro", name: "መዝጊያ", nameLatin: "Outro" },
];

export const getSectionTypes = cache(
  async (): Promise<SectionTypeRow[]> => STATIC_SECTION_TYPES
);

export const COLOR_TOKENS = ["accent", "gold", "ink", "muted"] as const;

export function sectionDisplay(s: Section, byType: Map<string, SectionTypeRow>) {
  const t = s.type === "custom" ? undefined : byType.get(s.type);
  const labelBase =
    s.type === "custom"
      ? s.label ?? ""
      : t && (t.labelShown || s.ordinal)
        ? `${t.name}${s.ordinal ? ` ${s.ordinal}` : ""} · ${t.nameLatin}${s.ordinal ? ` ${s.ordinal}` : ""}`
        : "";
  const repeatSuffix = s.repeat && s.repeat > 1 ? `×${s.repeat}` : "";
  const label = labelBase
    ? repeatSuffix
      ? `${labelBase} ${repeatSuffix}`
      : labelBase
    : repeatSuffix;
  const classes = [
    "stanza",
    t?.highlight ? "highlight" : "",
    s.type === "chorus" ? "chorus" : "", // back-compat hook for CSS/tests
    t?.italic ? "italic" : "",
    t?.bold ? "font-bold" : "",
    t?.underline ? "underline" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const style =
    t && t.indent > 0 ? { paddingLeft: `${t.indent * 1.4}rem` } : undefined;
  const labelStyle = t?.color ? { color: `var(--${t.color})` } : undefined;
  return { label, classes, style, labelStyle };
}
