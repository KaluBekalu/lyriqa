import type { Section } from "./lyrics";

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

// Mirrors prisma/seed-data SECTION_TYPES. Clients start from this list and may
// overlay a fetched registry once the API exposes one.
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

export const COLOR_TOKENS = ["accent", "gold", "ink", "muted"] as const;
export type ColorToken = (typeof COLOR_TOKENS)[number];

export type SectionDisplay = {
  label: string;
  highlight: boolean;
  chorus: boolean;
  italic: boolean;
  bold: boolean;
  underline: boolean;
  indent: number;
  color: ColorToken | null;
};

export function byTypeMap(types: SectionTypeRow[]): Map<string, SectionTypeRow> {
  return new Map(types.map((t) => [t.slug, t]));
}

function asColorToken(color: string | null | undefined): ColorToken | null {
  return (COLOR_TOKENS as readonly string[]).includes(color ?? "")
    ? (color as ColorToken)
    : null;
}

export function sectionDisplay(
  s: Section,
  byType: Map<string, SectionTypeRow>,
): SectionDisplay {
  const t = s.type === "custom" ? undefined : byType.get(s.type);
  const labelBase =
    s.type === "custom"
      ? (s.label ?? "")
      : t && (t.labelShown || s.ordinal)
        ? `${t.name}${s.ordinal ? ` ${s.ordinal}` : ""} · ${t.nameLatin}${s.ordinal ? ` ${s.ordinal}` : ""}`
        : "";
  const repeatSuffix = s.repeat && s.repeat > 1 ? `×${s.repeat}` : "";
  const label = labelBase
    ? repeatSuffix
      ? `${labelBase} ${repeatSuffix}`
      : labelBase
    : repeatSuffix;
  return {
    label,
    highlight: t?.highlight ?? false,
    chorus: s.type === "chorus",
    italic: t?.italic ?? false,
    bold: t?.bold ?? false,
    underline: t?.underline ?? false,
    indent: t?.indent ?? 0,
    color: asColorToken(t?.color),
  };
}
